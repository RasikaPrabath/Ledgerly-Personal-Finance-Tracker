import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash;
      const search = window.location.search;
      const isAuthCallback =
        hash.includes("access_token=") ||
        hash.includes("id_token=") ||
        hash.includes("error=") ||
        search.includes("code=");

      if (isAuthCallback) {
        await new Promise<void>((resolve) => {
          const timeout = setTimeout(resolve, 5000);
          const { data } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user) {
              clearTimeout(timeout);
              data.subscription.unsubscribe();
              resolve();
            }
          });
        });
      }
    }

    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: () => <Outlet />,
});
