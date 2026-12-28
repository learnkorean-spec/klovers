import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { nextStep, payMessage, paysByBank, type UnpaidBooking } from "@/lib/unpaidBookings";

async function load(): Promise<UnpaidBooking[]> {
  // course_language is newer than the generated types.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from("enrollments")
    .select("id, user_id, plan_type, duration, classes_included, amount, currency, course_language, approval_status, receipt_url, admin_notes, created_at")
    .neq("payment_status", "PAID")
    .neq("approval_status", "REJECTED")
    .eq("enrollment_status", "active")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  if (error) throw error;
  const rows = (data ?? []) as Array<Omit<UnpaidBooking, "name" | "phone"> & { user_id: string }>;
  if (rows.length === 0) return [];
  const people = await supabase.from("profiles").select("user_id, name, email, phone").in("user_id", rows.map((r) => r.user_id));
  if (people.error) throw people.error;
  const who = new Map((people.data ?? []).map((p) => [p.user_id, p]));
  return rows.map((r) => {
    const p = who.get(r.user_id);
    return { ...r, name: p?.name || p?.email || "Student", phone: p?.phone ?? null };
  });
}

/**
 * Every booking that is not paid yet. Outside Egypt a student books first and
 * then writes to Re for the bank details (Re, 28 Dec 2026), so this is where
 * she sees who is waiting for them, with the message ready to send.
 */
export default function UnpaidBookings() {
  const { data, isLoading, error, refetch } = useQuery({ queryKey: ["admin", "unpaid-bookings"], queryFn: load, staleTime: 30_000 });

  if (isLoading) return <Skeleton className="h-24 rounded-lg" />;
  if (error || !data) {
    return (
      <p role="alert" className="text-sm text-destructive">
        Could not load the unpaid bookings. <Button size="sm" variant="outline" onClick={() => void refetch()}>Try again</Button>
      </p>
    );
  }
  if (data.length === 0) return <p className="text-sm text-muted-foreground">Every booking is paid.</p>;

  return (
    <Card>
      <CardContent className="divide-y p-0">
        {data.map((b) => {
          const digits = (b.phone ?? "").replace(/\D/g, "");
          return (
            <div key={b.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
              <div className="min-w-0 flex-1 basis-56">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  <span dir="auto">{b.name}</span>
                  <Badge variant="outline">{paysByBank(b) ? "Bank transfer" : "InstaPay"}</Badge>
                </p>
                <p className="text-sm text-muted-foreground">
                  <span className="capitalize">{b.course_language ?? "korean"} {b.plan_type}</span> · {b.classes_included} classes ·{" "}
                  <span className="font-semibold text-foreground">{Number(b.amount).toLocaleString("en-US")} {b.currency || "EGP"}</span> · booked{" "}
                  {new Date(b.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </p>
                <p className="text-sm">{nextStep(b)}</p>
              </div>
              {b.receipt_url || digits.length < 8 ? null : (
                <Button asChild size="sm">
                  <a href={`https://wa.me/${digits}?text=${encodeURIComponent(payMessage(b))}`} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="mr-1 h-4 w-4" /> Message on WhatsApp
                  </a>
                </Button>
              )}
              {!b.receipt_url && digits.length < 8 && <span className="text-xs text-muted-foreground">No phone number saved</span>}
              <Button asChild size="sm" variant={b.receipt_url ? "default" : "outline"}>
                <Link to="/admin?tab=enrollments">{b.receipt_url ? "Check the receipt" : "Open booking"}</Link>
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
