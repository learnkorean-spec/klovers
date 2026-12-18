import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Mail, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Messages visitors and students sent from the site's message box
 * (MessageBox.tsx -> submit-message -> site_messages), newest first.
 *
 * New ones stay on top until they are handled. "Replied" is set when Re taps
 * WhatsApp or Email, since that is the moment she answers; "Archive" hides a
 * message without deleting it.
 */
interface Row {
  id: string;
  created_at: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  page_path: string;
  cta: string;
  language: string;
  status: "new" | "read" | "replied" | "archived";
}

const QUERY_KEY = ["admin-site-messages"];

const SiteMessagesInbox = () => {
  const qc = useQueryClient();

  const { data, error, isLoading } = useQuery({
    queryKey: QUERY_KEY,
    refetchInterval: 60_000,
    queryFn: async (): Promise<Row[]> => {
      // The table is new and absent from the generated types, so the client is
      // widened for this one call.
      const { data, error } = await (supabase as any)
        .from("site_messages")
        .select("id, created_at, name, email, phone, message, page_path, cta, language, status")
        .neq("status", "archived")
        .order("created_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });

  const setStatus = async (id: string, status: Row["status"]) => {
    const { error: upErr } = await (supabase as any)
      .from("site_messages")
      .update({ status, handled_at: new Date().toISOString() })
      .eq("id", id);
    if (upErr) {
      console.error("[site-messages] update failed:", upErr);
      return;
    }
    qc.invalidateQueries({ queryKey: QUERY_KEY });
  };

  const rows = data ?? [];
  const unread = rows.filter((r) => r.status === "new").length;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="flex items-center gap-2 text-xs font-bold tracking-[0.08em] text-muted-foreground">
          MESSAGES
          {unread > 0 && <Badge className="text-[11px]">{unread} new</Badge>}
        </h2>
        <p className="text-xs text-muted-foreground">from the site message box · newest first</p>
      </div>

      {isLoading ? (
        <Skeleton className="h-20 rounded-lg" />
      ) : error ? (
        <Card>
          <CardContent className="p-5 text-sm text-destructive">
            Could not load messages. Reload to try again.
          </CardContent>
        </Card>
      ) : rows.length === 0 ? (
        <Card>
          <CardContent className="p-5 text-sm text-muted-foreground">No messages yet.</CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="space-y-2 p-4">
            {rows.map((r) => {
              const waDigits = r.phone.replace(/[^0-9]/g, "");
              const hasPhone = waDigits.length >= 8;
              const firstName = (r.name || "").trim().split(/\s+/)[0] || "there";
              const waLink = `https://wa.me/${waDigits}?text=${encodeURIComponent(
                `Hi ${firstName}! This is Reham from Klovers, thank you for your message.`,
              )}`;
              const mailLink = `mailto:${r.email}?subject=${encodeURIComponent("Your message to Klovers")}`;
              const when = new Date(r.created_at).toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                hour: "numeric",
                minute: "2-digit",
              });
              return (
                <div
                  key={r.id}
                  className={`space-y-2 rounded-md px-3 py-2 text-sm ${r.status === "new" ? "bg-primary/10" : "bg-muted/40"}`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{r.name || r.email || r.phone}</span>
                    {r.status === "new" && <Badge className="text-[11px]">New</Badge>}
                    {r.status === "replied" && (
                      <Badge variant="secondary" className="text-[11px]">Replied</Badge>
                    )}
                    <span className="text-xs text-muted-foreground">{when}</span>
                    <span className="text-xs text-muted-foreground">
                      {r.cta || "site"} · {r.page_path || "/"}
                    </span>
                  </div>
                  <p className="whitespace-pre-wrap break-words" dir="auto">
                    {r.message}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {hasPhone && (
                      <Button asChild size="sm" className="h-9 px-3 text-xs sm:h-7 sm:px-2">
                        <a href={waLink} target="_blank" rel="noopener noreferrer" onClick={() => setStatus(r.id, "replied")}>
                          <MessageCircle className="mr-1 h-3.5 w-3.5" />
                          WhatsApp
                        </a>
                      </Button>
                    )}
                    {r.email && (
                      <Button asChild size="sm" variant="outline" className="h-9 px-3 text-xs sm:h-7 sm:px-2">
                        <a href={mailLink} onClick={() => setStatus(r.id, "replied")}>
                          <Mail className="mr-1 h-3.5 w-3.5" />
                          Email
                        </a>
                      </Button>
                    )}
                    {r.status === "new" && (
                      <Button size="sm" variant="ghost" className="h-9 px-3 text-xs sm:h-7 sm:px-2" onClick={() => setStatus(r.id, "read")}>
                        Mark read
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" className="h-9 px-3 text-xs sm:h-7 sm:px-2" onClick={() => setStatus(r.id, "archived")}>
                      Archive
                    </Button>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </section>
  );
};

export default SiteMessagesInbox;
