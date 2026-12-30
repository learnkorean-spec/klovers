import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAdminLtr } from "@/hooks/admin/useAdminLtr";
import { adminLang } from "@/lib/adminArabic";
import { withTimeout } from "@/lib/withTimeout";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  // The admin has its own language switch, separate from the site language.
  useAdminLtr();
  const lang = adminLang();
  const dir = lang === "ar" ? "rtl" : "ltr";
  const [status, setStatus] = useState<"loading" | "authorized" | "unauthorized" | "error">("loading");

  useEffect(() => {
    const check = async () => {
      try {
        // getSession() awaits a token refresh when the stored token has
        // expired; withTimeout stops that from hanging forever (same
        // real-world failure mode as the 17 Oct 2026 outage withTimeout was
        // built for) and leaving the admin on an unlabeled spinner with no
        // way out.
        const { data: { session } } = await withTimeout(supabase.auth.getSession(), 8000, "session");
        if (!session) {
          setStatus("unauthorized");
          return;
        }

        const { data, error } = await withTimeout(
          supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", session.user.id)
            .eq("role", "admin")
            .maybeSingle(),
          8000,
          "role check",
        );

        // A failed lookup is not "not an admin". Sending her to the login page
        // for a dropped connection looks like being logged out; an admin who
        // is already in keeps the page, anyone else sees a retry.
        if (error) {
          setStatus((prev) => (prev === "authorized" ? prev : "error"));
          return;
        }

        setStatus(data ? "authorized" : "unauthorized");
      } catch {
        setStatus((prev) => (prev === "authorized" ? prev : "error"));
      }
    };

    check();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      check();
    });

    return () => subscription.unsubscribe();
  }, []);

  if (status === "loading") {
    return (
      <div data-admin-root dir={dir} lang={lang} className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground" role="status">Loading...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div data-admin-root dir={dir} lang={lang} className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background">
        <p className="text-muted-foreground">Could not check your access. Check your connection and try again.</p>
        <button className="rounded-md border px-3 py-1.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }

  if (status === "unauthorized") {
    return <Navigate to="/admin/login" replace />;
  }

  return <div data-admin-root dir={dir} lang={lang}>{children}</div>;
};

export default ProtectedRoute;
