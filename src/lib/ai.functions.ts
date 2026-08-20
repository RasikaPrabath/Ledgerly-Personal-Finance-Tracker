import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { addMonthsToMonth, monthEnd, monthLabel, monthStart } from "@/lib/dates";

const monthArg = z.object({ month: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });

const MODEL = "gemini-3.6-flash";

export const getSummaries = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("ai_summaries")
      .select("id, month, content, model, created_at")
      .order("month", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const generateMonthlySummary = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => monthArg.parse(d))
  .handler(async ({ data, context }) => {
    const apiKey = process.env["GOOGLE_GENERATIVE_AI_API_KEY"];
    if (!apiKey) throw new Error("Gemini AI API key is not configured in .env file.");

    const month = monthStart(data.month);
    const prev = addMonthsToMonth(month, -1);

    const [profile, txns, cats, budgets] = await Promise.all([
      context.supabase.from("profiles").select("currency").eq("id", context.userId).maybeSingle(),
      context.supabase
        .from("transactions")
        .select("type, amount, occurred_on, category_id")
        .gte("occurred_on", prev)
        .lte("occurred_on", monthEnd(month)),
      context.supabase.from("categories").select("id, name"),
      context.supabase.from("budgets").select("category_id, limit_amount").eq("month", month),
    ]);
    if (txns.error) throw new Error(txns.error.message);

    const currency = profile.data?.currency ?? "LKR";
    const catName = new Map((cats.data ?? []).map((c) => [c.id, c.name]));
    const rows = (txns.data ?? []).map((t) => ({
      ...t,
      amount: Number(t.amount),
      occurred_on: String(t.occurred_on).slice(0, 10),
    }));
    const inRange = (m: string) => (t: { occurred_on: string }) =>
      t.occurred_on >= m && t.occurred_on <= monthEnd(m);

    const summarise = (m: string) => {
      const slice = rows.filter(inRange(m));
      const byCat: Record<string, number> = {};
      for (const t of slice) {
        if (t.type !== "expense") continue;
        const key = t.category_id
          ? (catName.get(t.category_id) ?? "Uncategorised")
          : "Uncategorised";
        byCat[key] = (byCat[key] ?? 0) + t.amount;
      }
      return {
        income: slice.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0),
        expense: slice.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0),
        transactions: slice.length,
        byCategory: byCat,
      };
    };

    const thisMonth = summarise(month);
    const lastMonth = summarise(prev);

    if (thisMonth.transactions === 0) {
      throw new Error("No transactions in this month yet — add some first.");
    }

    const budgetLines = (budgets.data ?? []).map((b) => ({
      category: catName.get(b.category_id) ?? "Category",
      limit: Number(b.limit_amount),
      spent: thisMonth.byCategory[catName.get(b.category_id) ?? ""] ?? 0,
    }));

    const systemPrompt =
      "You are a careful personal-finance coach. Write in plain, warm English for a non-accountant. " +
      "Use short markdown sections and bullet points. Never invent numbers that are not in the data. " +
      "Always end with a section '## What to do next' containing exactly 3 concrete, specific actions.";

    const promptStr = [
      `Currency: ${currency}`,
      `Month reviewed: ${monthLabel(month)}`,
      `This month: ${JSON.stringify(thisMonth)}`,
      `Previous month (${monthLabel(prev)}): ${JSON.stringify(lastMonth)}`,
      `Budgets for this month: ${JSON.stringify(budgetLines)}`,
      "",
      "Write the review with these sections: '## The headline', '## Where the money went', " +
        "'## Compared with last month', '## Budgets', '## What to do next'.",
    ].join("\n");

    let text = "";
    let usedModel = MODEL;

    // Primary attempt using google(MODEL)
    try {
      const res = await generateText({
        model: google(MODEL),
        system: systemPrompt,
        prompt: promptStr,
      });
      text = res.text;
    } catch {
      // Fallback loop trying valid endpoint models
      const fallbacks = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];
      for (const fbModel of fallbacks) {
        try {
          const resp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${fbModel}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    role: "user",
                    parts: [{ text: `${systemPrompt}\n\n${promptStr}` }],
                  },
                ],
              }),
            },
          );
          if (resp.ok) {
            const json = await resp.json();
            const candidateText = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (candidateText) {
              text = candidateText;
              usedModel = fbModel;
              break;
            }
          }
        } catch {
          // Ignore fallback model attempts
        }
      }
    }

    if (!text) {
      throw new Error("Could not generate summary using Gemini AI API.");
    }

    const { error } = await context.supabase.from("ai_summaries").upsert(
      {
        user_id: context.userId,
        month,
        content: text,
        model: usedModel,
        created_at: new Date().toISOString(),
      },
      { onConflict: "user_id,month" },
    );
    if (error) throw new Error(error.message);

    return { month, content: text };
  });

const scanReceiptInput = z.object({
  imageBase64: z.string(),
  mimeType: z.string().default("image/jpeg"),
});

export const scanReceipt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => scanReceiptInput.parse(d))
  .handler(async ({ data, context }) => {
    const apiKey = process.env["GOOGLE_GENERATIVE_AI_API_KEY"];
    if (!apiKey) throw new Error("Gemini AI API key is not configured in .env file.");

    const { data: categories } = await context.supabase.from("categories").select("id, name, kind");
    const categoryList = (categories ?? [])
      .map((c) => `ID: ${c.id}, Name: ${c.name}, Kind: ${c.kind}`)
      .join("\n");

    const promptText = `Analyze this receipt, bill, or invoice image and extract the transaction details.
Identify all items purchased. Group the items by their logical categories (e.g. all groceries together, all personal care items together, all medicines/healthcare together).
For each category group, create an entry in the "items" array. If there is only one category of item, or it's a simple receipt, return a single item in the array.

Return strictly valid JSON only (no markdown, no code block formatting) matching this exact format:
{
  "merchant": "Store or Vendor Name",
  "date": "YYYY-MM-DD",
  "items": [
    {
      "amount": 1234.50,
      "type": "expense",
      "note": "Description of items in this group (e.g. Milk, Bread, Eggs)",
      "category_id": "matching_category_id_or_null"
    }
  ]
}

Today's date is ${new Date().toISOString().slice(0, 10)}.
If date is missing, default to today's date (${new Date().toISOString().slice(0, 10)}).
Extract numeric float amount without currency symbols.
Match category_id to the most appropriate category ID from this list if relevant (otherwise null):
${categoryList}`;

    const cleanBase64 = data.imageBase64.replace(/^data:[^;]+;base64,/, "");
    let jsonStr = "";

    try {
      const res = await generateText({
        model: google(MODEL),
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: promptText },
              { type: "image", image: `data:${data.mimeType};base64,${cleanBase64}` },
            ],
          },
        ],
      });
      jsonStr = res.text;
    } catch {
      const fallbacks = ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-pro"];
      for (const fbModel of fallbacks) {
        try {
          const resp = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${fbModel}:generateContent?key=${apiKey}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                contents: [
                  {
                    role: "user",
                    parts: [
                      { text: promptText },
                      {
                        inline_data: {
                          mime_type: data.mimeType,
                          data: cleanBase64,
                        },
                      },
                    ],
                  },
                ],
              }),
            },
          );
          if (resp.ok) {
            const json = await resp.json();
            const candidateText = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (candidateText) {
              jsonStr = candidateText;
              break;
            }
          }
        } catch {
          // Continue to next fallback
        }
      }
    }

    if (!jsonStr) {
      throw new Error("Could not process receipt image with AI.");
    }

    const cleaned = jsonStr.replace(/```json\s*|\s*```/g, "").trim();
    try {
      const parsed = JSON.parse(cleaned);
      const items =
        Array.isArray(parsed.items) && parsed.items.length > 0
          ? parsed.items.map((item: any) => ({
              amount: Number(item.amount || 0),
              type: (item.type === "income" ? "income" : "expense") as "income" | "expense",
              note: String(item.note || parsed.merchant || "Receipt Item"),
              category_id:
                item.category_id && item.category_id !== "null" ? String(item.category_id) : null,
            }))
          : [
              {
                amount: Number(parsed.amount || 0),
                type: (parsed.type === "income" ? "income" : "expense") as "income" | "expense",
                note: String(parsed.note || parsed.merchant || "Receipt Scan"),
                category_id:
                  parsed.category_id && parsed.category_id !== "null"
                    ? String(parsed.category_id)
                    : null,
              },
            ];

      return {
        merchant: String(parsed.merchant || ""),
        date: String(parsed.date || new Date().toISOString().slice(0, 10)),
        items,
      };
    } catch {
      throw new Error(
        "AI could not parse structured data from receipt. Please verify image clarity.",
      );
    }
  });
