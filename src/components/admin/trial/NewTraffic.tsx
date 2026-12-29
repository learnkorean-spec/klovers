import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserPlus, MessageCircle, Send, Mail, Video } from "lucide-react";

/**
 * "New traffic": who arrived recently and has NOT yet booked a trial.
 *
 * Old pending bookings sit in the session list; this answers a different
 * question — is fresh traffic coming in, and where does it stall? Read-only.
 * "Organic" means no utm_source on the lead.
 */

interface LeadRow {
  id: string;
  name: string | null;
  email: string | null;
  status: string | null;
  source: string | null;
  utm_source: string | null;
  country: string | null;
  created_at: string;
}
interface BookingRow {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  status: string | null;
  class_language: string | null;
  trial_date: string | null;
  start_time: string | null;
  timezone: string | null;
  meeting_url: string | null;
  email_sent_at: string | null;
  confirmation_token: string | null;
  created_at: string;
}

/**
 * The message Re sends from the WhatsApp and Telegram buttons: signed by
 * her, with the student's own confirm-attendance link (same /trial-confirm
 * link the pre-trial email uses) and a pointer to the trial book waiting on
 * the dashboard. No dashes, written the way she talks.
 */
function trialMessage(b: BookingRow, when: string | null): string {
  const firstName = (b.name ?? "").trim().split(/\s+/)[0] || "there";
  const name = firstName.charAt(0).toUpperCase() + firstName.slice(1).toLowerCase();
  const confirmUrl = b.confirmation_token
    ? `https://kloversegy.com/trial-confirm?token=${b.confirmation_token}&response=yes`
    : "https://kloversegy.com/dashboard";
  const lines = [
    `Hi ${name}! \u{1F44B} This is Teacher Reham from Klovers Korean \u{1F1F0}\u{1F1F7}`,
    "",
    "I'm so happy you booked your free trial class with us! I can't wait to meet you and start your Korean journey together \u{2728}",
  ];
  if (when) {
    lines.push("", `\u{1F4C5} Your class: ${when} at ${b.start_time ?? "TBA"} (${(b.timezone ?? "Africa/Cairo").replace("Africa/Cairo", "Cairo time")})`);
  }
  lines.push(
    "",
    "\u{2705} Please confirm you're coming by tapping here:",
    confirmUrl,
    "",
    "\u{1F381} A little gift for you: your free trial book is ready on your dashboard. Download it before class so you can follow along with me:",
    "https://kloversegy.com/dashboard",
    "",
    "If you have any question at all, just message me here. See you in class! \u{1F60A}",
    "",
    "Teacher Reham",
    "Klovers Korean",
  );
  return lines.join("\n");
}

/** "2026-11-14" -> "Sat 14 Nov". Parsed as a plain date, never shifted by a timezone. */
function formatTrialDate(iso: string | null): string | null {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(Date.UTC(y, m - 1, d));
  const weekday = dt.toLocaleString("en-GB", { weekday: "short", timeZone: "UTC" });
  const month = dt.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  return `${weekday} ${d} ${month}`;
}

const WINDOWS = ["7", "14", "30"] as const;

const sourceLabel = (s: string | null) =>
  s === "signup" ? "Signed up"
  : s === "complete-profile" ? "Completed profile"
  : s === "trial-booking-authed" ? "Booked a trial"
  : s || "—";

const fmt = (v: string) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" });

const NewTraffic = () => {
  const [days, setDays] = useState<(typeof WINDOWS)[number]>("7");
  const since = useMemo(() => new Date(Date.now() - Number(days) * 86400000).toISOString(), [days]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "new-traffic", days],
    staleTime: 60 * 1000,
    queryFn: async () => {
      const [leadsRes, bookingsRes, allBookingsRes] = await Promise.all([
        supabase
          .from("leads")
          .select("id, name, email, status, source, utm_source, country, created_at")
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .limit(500),
        supabase
          .from("trial_bookings")
          .select("id, name, email, phone, status, class_language, trial_date, start_time, timezone, meeting_url, email_sent_at, confirmation_token, created_at")
          .gte("created_at", since)
          .neq("status", "cancelled")
          .order("created_at", { ascending: false })
          .limit(500),
        // Everyone who already holds a live trial, whenever they booked.
        supabase.from("trial_bookings").select("email").neq("status", "cancelled").limit(5000),
      ]);
      if (leadsRes.error) throw leadsRes.error;
      if (bookingsRes.error) throw bookingsRes.error;
      if (allBookingsRes.error) throw allBookingsRes.error;

      const bookings = (bookingsRes.data ?? []) as BookingRow[];

      // Telegram link status per booking — so a WhatsApp number with no
      // Telegram link yet (or the other way round) is visible on the same
      // row, not something she has to go check in a second screen while a
      // fresh lead goes cold.
      let telegramLinked = new Set<string>();
      if (bookings.length > 0) {
        const tgRes = await supabase
          .from("trial_telegram")
          .select("booking_id, linked_at")
          .in("booking_id", bookings.map((b) => b.id));
        if (!tgRes.error) {
          telegramLinked = new Set(
            (tgRes.data ?? [])
              .filter((t: { linked_at: string | null }) => !!t.linked_at)
              .map((t: { booking_id: string }) => t.booking_id),
          );
        }
      }

      return {
        leads: (leadsRes.data ?? []) as LeadRow[],
        bookings,
        telegramLinked,
        bookedEmails: new Set((allBookingsRes.data ?? []).map((b: { email: string | null }) => (b.email || "").toLowerCase())),
      };
    },
  });

  const view = useMemo(() => {
    if (!data) return null;
    const waiting = data.leads.filter(
      (l) => l.email && !data.bookedEmails.has(l.email.toLowerCase()) && l.status !== "enrolled",
    );
    const enrolled = data.leads.filter((l) => l.status === "enrolled");
    return { waiting, enrolled };
  }, [data]);

  return (
    <Card>
      <CardHeader className="py-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <CardTitle className="text-sm flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            New traffic
            <span className="text-xs text-muted-foreground font-normal">
              {view
                ? `${data!.bookings.length} new trial booking${data!.bookings.length === 1 ? "" : "s"} · ${view.waiting.length} signed up, no trial yet · ${view.enrolled.length} enrolled`
                : ""}
            </span>
          </CardTitle>
          <Select value={days} onValueChange={(v) => setDays(v as (typeof WINDOWS)[number])}>
            <SelectTrigger className="h-8 w-[130px] text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {WINDOWS.map((w) => <SelectItem key={w} value={w}>Last {w} days</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="pt-0 pb-3 space-y-3">
        {isLoading && <p role="status" className="text-xs text-muted-foreground">Loading…</p>}

        {data && data.bookings.length > 0 && (
          <div>
            <p className="text-xs font-medium mb-1">New trial bookings</p>
            <div className="rounded-md border divide-y">
              {data.bookings.map((b) => {
                const waDigits = b.phone?.replace(/[^0-9]/g, "") ?? "";
                const hasPhone = waDigits.length >= 8;
                const trialWhen = formatTrialDate(b.trial_date);
                const msg = trialMessage(b, trialWhen);
                // api.whatsapp.com keeps emoji intact; wa.me's redirect
                // turned the wave into "\uFFFD" in WhatsApp Web.
                const waLink = hasPhone
                  ? `https://api.whatsapp.com/send?phone=${waDigits}&text=${encodeURIComponent(msg)}`
                  : `https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`;
                // Telegram can't open a chat by phone number with text, so
                // this opens Telegram's share sheet with the same message.
                const tgLink = `https://t.me/share/url?url=${encodeURIComponent("https://kloversegy.com/dashboard")}&text=${encodeURIComponent(msg)}`;
                const tgLinked = data.telegramLinked.has(b.id);
                const emailSent = !!b.email_sent_at;
                return (
                  <div key={b.id} className="flex flex-col gap-1.5 px-2.5 py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="min-w-0">
                        <span className="font-medium block truncate">{b.name || "—"}</span>
                        <span className="text-muted-foreground block truncate">{b.email}</span>
                      </span>
                      <span className="flex items-center gap-2 shrink-0 text-muted-foreground">
                        {b.class_language && <Badge variant="outline" className="text-[11px]">{b.class_language}</Badge>}
                        {fmt(b.created_at)}
                      </span>
                    </div>

                    {/* The trial itself, stated plainly — date, time and whose
                        timezone the time is in — so "when is her trial" is
                        never a second lookup, and not confusable with the
                        "Nov 13" above, which is only when she signed up. */}
                    <p className="font-medium text-foreground">
                      {trialWhen
                        ? `Trial: ${trialWhen} · ${b.start_time ?? "TBA"} (${b.timezone ?? "Africa/Cairo"})`
                        : "Trial: no date booked yet"}
                    </p>

                    {/* Every channel and every status she needs, on the row
                        itself — if WhatsApp doesn't land, Telegram status,
                        whether the pre-trial email with the real class link
                        went out, and the link itself are all still right
                        here, so the lead isn't lost to a screen she'd have
                        to go open separately. */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button asChild size="sm" variant={hasPhone ? "default" : "outline"} className="h-6 px-2 text-[11px]">
                        <a href={waLink} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="mr-1 h-3 w-3" />
                          {hasPhone ? "WhatsApp" : "No number"}
                        </a>
                      </Button>
                      <Button asChild size="sm" variant={tgLinked ? "default" : "secondary"} className="h-6 px-2 text-[11px] font-normal">
                        <a href={tgLink} target="_blank" rel="noopener noreferrer" title="Send the trial message on Telegram">
                          <Send className="mr-1 h-3 w-3" />
                          {tgLinked ? "Telegram linked" : "Not on Telegram yet"}
                        </a>
                      </Button>
                      <Badge
                        variant={emailSent ? "default" : "destructive"}
                        className="h-6 gap-1 px-2 text-[11px] font-normal"
                      >
                        <Mail className="h-3 w-3" />
                        {emailSent ? "Pre-trial email sent" : "Email NOT sent"}
                      </Badge>
                    </div>

                    {/* The actual link the student's email points at, spelled
                        out rather than hidden behind a generic button label —
                        so there is no doubt which room is the real one for
                        this trial. Red and explicit when there is none yet,
                        since a confirmed booking with no room is exactly the
                        gap that leaves a student with nowhere to go. */}
                    {b.meeting_url ? (
                      <a
                        href={b.meeting_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        // Deliberately NOT text-primary: this theme's
                        // --primary is brand yellow (60 100% 50%), which on
                        // the card's white/light background is close to
                        // unreadable — confirmed from Re's screenshot, where
                        // this exact link was invisible. Plain readable blue,
                        // underlined always (not just on hover), is the only
                        // safe choice for body-text links here; text-primary
                        // must not be reused for a link anywhere in this file.
                        className="flex items-center gap-1 truncate text-[11px] font-medium text-blue-700 underline decoration-blue-700/40 underline-offset-2 hover:decoration-blue-700 dark:text-blue-400 dark:decoration-blue-400/40 dark:hover:decoration-blue-400"
                      >
                        <Video className="h-3 w-3 shrink-0" />
                        <span className="truncate">{b.meeting_url}</span>
                      </a>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-medium text-destructive">
                        <Video className="h-3 w-3 shrink-0" />
                        No meeting link set yet
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {view && (
          <div>
            <p className="text-xs font-medium mb-1">Signed up, no trial booked yet</p>
            {view.waiting.length === 0 ? (
              <p className="text-xs text-muted-foreground">Nobody in this period.</p>
            ) : (
              <div className="rounded-md border divide-y">
                {view.waiting.map((l) => (
                  <div key={l.id} className="flex items-center justify-between gap-2 px-2.5 py-1.5 text-xs">
                    <span className="min-w-0">
                      <span className="font-medium block truncate">{l.name || "—"}</span>
                      <span className="text-muted-foreground block truncate">{l.email}</span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0 text-muted-foreground">
                      <Badge variant="secondary" className="text-[11px]">{l.utm_source ? l.utm_source : "organic"}</Badge>
                      <Badge variant="outline" className="text-[11px]">{sourceLabel(l.source)}</Badge>
                      {l.country && <span>{l.country}</span>}
                      {fmt(l.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {data && data.bookings.length === 0 && (
          <p className="text-xs text-muted-foreground">No new trial bookings in the last {days} days.</p>
        )}
      </CardContent>
    </Card>
  );
};

export default NewTraffic;
