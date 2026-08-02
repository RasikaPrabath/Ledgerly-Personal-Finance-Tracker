import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatMoney } from "./money";
import { monthLabel } from "./dates";

export interface TransactionReportData {
  month: string;
  userDisplayName?: string | null | undefined;
  userEmail?: string | null | undefined;
  currency: string;
  transactions: Array<{
    id: string;
    occurred_on: string;
    type: "income" | "expense";
    amount: number;
    note?: string | null | undefined;
    category_name?: string | null | undefined;
    source?: string | null | undefined;
  }>;
  categories: Array<{
    id: string;
    name: string;
    kind: "income" | "expense";
    color?: string | undefined;
  }>;
}

export function generateMonthlyPdfReport(data: TransactionReportData): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const currency = data.currency || "LKR";
  const formattedMonth = monthLabel(data.month);

  // Sort transactions in ascending date order (1st of month to end of month)
  const sortedTransactions = [...data.transactions].sort((a, b) =>
    a.occurred_on.localeCompare(b.occurred_on),
  );

  // Calculations
  const incomeTxns = sortedTransactions.filter((t) => t.type === "income");
  const expenseTxns = sortedTransactions.filter((t) => t.type === "expense");
  const totalIncome = incomeTxns.reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = expenseTxns.reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIncome - totalExpense;

  // Category breakdown
  const catExpenseMap = new Map<string, number>();
  for (const t of expenseTxns) {
    const name = t.category_name || "Uncategorised";
    catExpenseMap.set(name, (catExpenseMap.get(name) || 0) + t.amount);
  }

  const categoryBreakdown = Array.from(catExpenseMap.entries())
    .map(([name, amount]) => ({
      name,
      amount,
      percentage: totalExpense > 0 ? (amount / totalExpense) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Styling palette
  const primaryColor: [number, number, number] = [16, 185, 129]; // Mint / Emerald #10b981
  const darkSlate: [number, number, number] = [15, 23, 42]; // #0f172a
  const textDark: [number, number, number] = [30, 41, 59]; // #1e293b
  const textMuted: [number, number, number] = [100, 116, 139]; // #64748b
  const expenseColor: [number, number, number] = [239, 68, 68]; // #ef4444
  const bgLight: [number, number, number] = [248, 250, 252]; // #f8fafc

  let y = 15;

  // 1. Header & Branding Banner
  doc.setFillColor(darkSlate[0]!, darkSlate[1]!, darkSlate[2]!);
  doc.rect(0, 0, 210, 36, "F");

  // Logo Icon (Wallet symbol vector inside mint circle)
  doc.setFillColor(primaryColor[0]!, primaryColor[1]!, primaryColor[2]!);
  doc.roundedRect(14, 9, 14, 14, 3, 3, "F");

  // White inner wallet graphic
  doc.setLineWidth(0.8);
  doc.setDrawColor(255, 255, 255);
  doc.roundedRect(17, 13, 8, 6, 1, 1, "S");
  doc.circle(23, 16, 0.8, "F");

  // App Title & Tagline
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text("Ledgerly", 32, 17);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184); // #94a3b8
  doc.text("PERSONAL FINANCE TRACKER", 32, 22);

  // Document Title (Right-aligned inside header)
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text("MONTHLY FINANCIAL STATEMENT", 196, 16, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(16, 185, 129); // Mint accent
  doc.text(formattedMonth, 196, 22, { align: "right" });

  y = 44;

  // 2. Account Details Metadata
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(textDark[0]!, textDark[1]!, textDark[2]!);
  doc.text("Statement Account:", 14, y);
  doc.setFont("helvetica", "normal");
  doc.text(data.userDisplayName || data.userEmail || "Account Holder", 46, y);

  const todayStr = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  doc.setFont("helvetica", "bold");
  doc.text("Generated On:", 135, y);
  doc.setFont("helvetica", "normal");
  doc.text(todayStr, 162, y);

  y += 7;

  // 3. Summary Stat Cards Box
  const boxWidth = 58;
  const boxHeight = 18;
  const boxGap = 4;

  // Income Card
  doc.setFillColor(240, 253, 244); // Light mint #f0fdf4
  doc.setDrawColor(187, 247, 208); // Border
  doc.roundedRect(14, y, boxWidth, boxHeight, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(22, 101, 52); // Dark green
  doc.text("TOTAL INCOME", 18, y + 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(16, 185, 129);
  doc.text(`+${formatMoney(totalIncome, currency)}`, 18, y + 13);

  // Expense Card
  const expX = 14 + boxWidth + boxGap;
  doc.setFillColor(254, 242, 242); // Light red #fef2f2
  doc.setDrawColor(254, 202, 202);
  doc.roundedRect(expX, y, boxWidth, boxHeight, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(153, 27, 27);
  doc.text("TOTAL EXPENSES", expX + 4, y + 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(239, 68, 68);
  doc.text(`-${formatMoney(totalExpense, currency)}`, expX + 4, y + 13);

  // Net Balance Card
  const netX = expX + boxWidth + boxGap;
  const isPositive = netBalance >= 0;
  doc.setFillColor(isPositive ? 240 : 254, isPositive ? 253 : 242, isPositive ? 244 : 242);
  doc.setDrawColor(isPositive ? 187 : 254, isPositive ? 247 : 202, isPositive ? 208 : 202);
  doc.roundedRect(netX, y, boxWidth, boxHeight, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(isPositive ? 22 : 153, isPositive ? 101 : 27, isPositive ? 52 : 27);
  doc.text("NET CASH FLOW", netX + 4, y + 5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(isPositive ? 16 : 239, isPositive ? 185 : 68, isPositive ? 129 : 68);
  doc.text(`${isPositive ? "+" : ""}${formatMoney(netBalance, currency)}`, netX + 4, y + 13);

  y += boxHeight + 8;

  const runAutoTable = (pdfDoc: any, options: any) => {
    if (typeof (pdfDoc as any).autoTable === "function") {
      (pdfDoc as any).autoTable(options);
    } else if (typeof autoTable === "function") {
      autoTable(pdfDoc, options);
    } else if (typeof (autoTable as any)?.default === "function") {
      (autoTable as any).default(pdfDoc, options);
    } else {
      console.error("autoTable function unavailable");
    }
  };

  // Helper to format date with day of week (e.g. "2026-08-02 (Sun)")
  const formatTxnDateWithDay = (dateStr: string) => {
    try {
      const d = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`);
      const dayName = d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
      return `${dateStr} (${dayName})`;
    } catch {
      return dateStr;
    }
  };

  // Daily Summary Calculation (Day-by-Day Totals)
  const dailySummaryMap = new Map<
    string,
    { date: string; income: number; expense: number; count: number }
  >();

  for (const t of sortedTransactions) {
    if (!dailySummaryMap.has(t.occurred_on)) {
      dailySummaryMap.set(t.occurred_on, { date: t.occurred_on, income: 0, expense: 0, count: 0 });
    }
    const entry = dailySummaryMap.get(t.occurred_on)!;
    entry.count += 1;
    if (t.type === "income") entry.income += t.amount;
    if (t.type === "expense") entry.expense += t.amount;
  }

  const dailySummaryList = Array.from(dailySummaryMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  const getFinalY = (pdfDoc: any, fallbackY: number): number => {
    const fy = pdfDoc.lastAutoTable?.finalY ?? pdfDoc.autoTable?.previous?.finalY;
    return typeof fy === "number" && !isNaN(fy) ? fy : fallbackY;
  };

  // 4. Category Breakdown Section (if any expenses)
  if (categoryBreakdown.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(darkSlate[0]!, darkSlate[1]!, darkSlate[2]!);
    doc.text("Expense Breakdown by Category", 14, y);

    y += 3;

    runAutoTable(doc, {
      startY: y,
      margin: { left: 14, right: 14 },
      head: [["Category Name", "Total Amount", "Share of Spending"]],
      body: categoryBreakdown.map((c) => [
        c.name,
        formatMoney(c.amount, currency),
        `${c.percentage.toFixed(1)}%`,
      ]),
      headStyles: {
        fillColor: darkSlate as [number, number, number],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: textDark as [number, number, number],
      },
      alternateRowStyles: {
        fillColor: bgLight as [number, number, number],
      },
      columnStyles: {
        0: { cellWidth: 80, fontStyle: "bold" },
        1: { cellWidth: 50, halign: "right" },
        2: { cellWidth: 52, halign: "right" },
      },
    });

    y = getFinalY(doc, y + 25) + 8;
  }

  // 5. Daily Cash Flow Totals Summary Section
  if (dailySummaryList.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(darkSlate[0]!, darkSlate[1]!, darkSlate[2]!);
    doc.text("Daily Totals Summary (Day-by-Day Activity)", 14, y);

    y += 3;

    runAutoTable(doc, {
      startY: y,
      margin: { left: 14, right: 14 },
      head: [["Date & Day", "Total Income", "Total Expense", "Daily Net Total", "Activity"]],
      body: dailySummaryList.map((d) => {
        const net = d.income - d.expense;
        const netSign = net >= 0 ? "+" : "";
        return [
          formatTxnDateWithDay(d.date),
          d.income > 0 ? `+${formatMoney(d.income, currency)}` : "-",
          d.expense > 0 ? `-${formatMoney(d.expense, currency)}` : "-",
          `${netSign}${formatMoney(net, currency)}`,
          `${d.count} txn${d.count > 1 ? "s" : ""}`,
        ];
      }),
      headStyles: {
        fillColor: darkSlate as [number, number, number],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 8,
      },
      bodyStyles: {
        fontSize: 8,
        textColor: textDark as [number, number, number],
      },
      alternateRowStyles: {
        fillColor: bgLight as [number, number, number],
      },
      columnStyles: {
        0: { cellWidth: 42, fontStyle: "bold" },
        1: { cellWidth: 35, halign: "right" },
        2: { cellWidth: 35, halign: "right" },
        3: { cellWidth: 40, halign: "right", fontStyle: "bold" },
        4: { cellWidth: 30, halign: "center" },
      },
      didParseCell: (dataCell: any) => {
        if (dataCell.section === "body" && dataCell.column.index === 3) {
          const val = String(dataCell.cell.raw);
          if (val.startsWith("+")) {
            dataCell.cell.styles.textColor = primaryColor as [number, number, number];
          } else if (val.startsWith("-")) {
            dataCell.cell.styles.textColor = expenseColor as [number, number, number];
          }
        }
      },
    });

    y = getFinalY(doc, y + 25) + 8;
  }

  // 5. Detailed Transactions Table Section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(darkSlate[0]!, darkSlate[1]!, darkSlate[2]!);
  doc.text(`Detailed Transactions (${sortedTransactions.length} Records)`, 14, y);

  y += 3;

  runAutoTable(doc, {
    startY: y,
    margin: { left: 14, right: 14 },
    head: [["Date & Day", "Description / Note", "Category", "Type", "Amount"]],
    body: sortedTransactions.map((t) => [
      formatTxnDateWithDay(t.occurred_on),
      t.note || t.category_name || "Transaction",
      t.category_name || "Uncategorised",
      t.type.toUpperCase(),
      `${t.type === "income" ? "+" : "-"}${formatMoney(t.amount, currency)}`,
    ]),
    headStyles: {
      fillColor: darkSlate as [number, number, number],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
    },
    bodyStyles: {
      fontSize: 8,
      textColor: textDark as [number, number, number],
    },
    alternateRowStyles: {
      fillColor: bgLight as [number, number, number],
    },
    columnStyles: {
      0: { cellWidth: 34, fontStyle: "bold" },
      1: { cellWidth: 56 },
      2: { cellWidth: 42 },
      3: { cellWidth: 20, halign: "center" },
      4: { cellWidth: 30, halign: "right", fontStyle: "bold" },
    },
    didParseCell: (dataCell: any) => {
      // Color code Income vs Expense in Amount column
      if (dataCell.section === "body" && dataCell.column.index === 4) {
        const val = String(dataCell.cell.raw);
        if (val.startsWith("+")) {
          dataCell.cell.styles.textColor = primaryColor as [number, number, number];
        } else if (val.startsWith("-")) {
          dataCell.cell.styles.textColor = expenseColor as [number, number, number];
        }
      }
    },
  });

  // Footer on all pages
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 284, 196, 284);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(textMuted[0]!, textMuted[1]!, textMuted[2]!);
    doc.text("Ledgerly Personal Finance Tracker • Confidential Financial Record", 14, 289);
    doc.text(`Page ${i} of ${totalPages}`, 196, 289, { align: "right" });
  }

  // Save / Download PDF
  const filename = `Ledgerly_Report_${data.month}.pdf`;
  doc.save(filename);
}
