import { runPrivateConfirmed } from "@/lib/privateConfirmed";
import { memo, useState, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AlertCircle, Check, ChevronDown, ChevronUp, Eye, Link, Mail, Pencil, Trash2, Undo2, X } from "lucide-react";
import type { Enrollment } from "@/types/admin";
import { formatMoney } from "@/lib/format";

export interface EnrollmentCardProps {
  enrollment: Enrollment;
  isActionableTab: boolean;
  isSelected: boolean;
  onToggleSelect: (id: string, checked: boolean) => void;

  // Per-row editing state
  editingPrice: string | undefined;
  onStartEditPrice: (e: Enrollment) => void;
  onChangeEditPrice: (id: string, value: string) => void;

  // Per-row reminder busy flag
  isSendingReminder: boolean;
  onSendPaymentMethodReminder: (e: Enrollment) => void;

  // Level fallback from CRM leads
  resolvedLevelFallback: string;

  // Action handlers
  onApprove: (e: Enrollment) => void;
  onApproveAndMatch: (e: Enrollment) => void;
  onReject: (e: Enrollment) => void;
  onRevert: (e: Enrollment) => void;
  onDelete: (id: string) => void;
  onViewReceipt: (e: Enrollment) => void;
  onRequestResubmission: (e: Enrollment) => void;
  onSendClassLink: (e: Enrollment) => void;
  onResendPaymentEmail: (e: Enrollment) => void;
  onResendApprovalEmail: (e: Enrollment) => void;
}

function paymentMethodLabel(method: string | null | undefined): string {
  if (!method) return "";
  if (method === "vodafone_cash") return "Vodafone Cash";
  if (method === "instapay") return "InstaPay";
  if (method === "bank_transfer") return "Bank Transfer";
  return method;
}

/**
 * A renewal is a student who already holds a group seat, so the matcher never
 * places her new enrollment and Approve stayed disabled. admin_confirm_receipt
 * approves it and moves her seat onto the new bundle.
 */
function ConfirmRenewalButton({ enrollmentId }: { enrollmentId: string }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    if (!window.confirm("Confirm this payment and open the new bundle on her current group seat?")) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("admin_confirm_receipt" as any, { _enrollment_id: enrollmentId });
    setBusy(false);
    if (error) {
      toast({ title: "Could not confirm", description: error.message, variant: "destructive" });
      return;
    }
    const r = (data || {}) as { sessions_remaining?: number; sessions_total?: number };
    void runPrivateConfirmed(enrollmentId);
    toast({ title: "Renewal confirmed", description: `Bundle open: ${r.sessions_remaining} of ${r.sessions_total} classes.` });
    qc.invalidateQueries({ queryKey: ["admin"] });
  };
  return (
    <Button size="sm" disabled={busy} onClick={confirm}>
      <Check className="h-4 w-4 mr-1" /> Approve renewal
    </Button>
  );
}

function EnrollmentCardInner(props: EnrollmentCardProps) {
  const {
    enrollment: e,
    isActionableTab,
    isSelected,
    onToggleSelect,
    editingPrice,
    onStartEditPrice,
    onChangeEditPrice,
    isSendingReminder,
    onSendPaymentMethodReminder,
    resolvedLevelFallback,
    onApprove,
    onApproveAndMatch,
    onReject,
    onRevert,
    onDelete,
    onViewReceipt,
    onRequestResubmission,
    onSendClassLink,
    onResendPaymentEmail,
    onResendApprovalEmail,
  } = props;

  const overdueDays = e.negative_since
    ? Math.max(0, Math.floor((Date.now() - new Date(e.negative_since).getTime()) / 86400000))
    : 0;

  // The group this enrolment is actually seated in. A student seated through
  // the schedule picker / hold_my_seat() has no preferred_day on the
  // enrolment -- the seat is the schedule, so read it.
  const [seatGroup, setSeatGroup] = useState<string | null>(null);
  const [seatChecked, setSeatChecked] = useState(e.plan_type !== "group");
  useEffect(() => {
    if (e.plan_type !== "group") return;
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("pkg_group_members")
        .select("group_id, pkg_groups(name)")
        .eq("enrollment_id", e.id)
        .limit(1);
      if (error) console.error("Failed to load seat group:", error);
      if (cancelled) return;
      const row = (data as { pkg_groups: { name: string } | null }[] | null)?.[0];
      setSeatGroup(row?.pkg_groups?.name ?? null);
      setSeatChecked(true);
    })();
    return () => { cancelled = true; };
  }, [e.id, e.plan_type]);

  const preferredDay = e.preferred_day || (e.preferred_days && e.preferred_days.length > 0 ? e.preferred_days[0] : null);
  const hasChosenDay = !!e.preferred_day || (!!e.preferred_days && e.preferred_days.length > 0);
  const missingSchedule = seatChecked && (!e.level || (!hasChosenDay && !seatGroup));
  const isUnpaidApproved = e.approval_status === "APPROVED" && e.payment_status !== "PAID";
  const isActionableStatus =
    e.approval_status === "PENDING" ||
    e.approval_status === "UNDER_REVIEW" ||
    e.approval_status === "PENDING_PAYMENT";

  const isManualPayment = e.payment_provider === "egypt_manual" || e.payment_provider === "manual";
  const hasReceipt = !!e.receipt_url && e.receipt_url.trim() !== "" && e.receipt_url !== "manual";
  const approveBlockedNoReceipt = isManualPayment && !hasReceipt;
  const canApprove = !approveBlockedNoReceipt;

  // Is this an unplaced, receipted payment from someone already in a group?
  const needsSeatLookup = isActionableStatus && e.plan_type === "group" && isManualPayment && hasReceipt && !e.matched_at;
  const [isRenewal, setIsRenewal] = useState(false);
  useEffect(() => {
    if (!needsSeatLookup) { setIsRenewal(false); return; }
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("pkg_group_members")
        .select("group_id")
        .eq("user_id", e.user_id)
        .eq("member_status", "active")
        .limit(1);
      if (error) console.error("Failed to check for a current seat:", error);
      if (!cancelled) setIsRenewal(!!data?.length);
    })();
    return () => { cancelled = true; };
  }, [needsSeatLookup, e.user_id]);

  const approveBlockReason = approveBlockedNoReceipt
    ? "Receipt required — ask the student to upload their payment receipt first."
    : undefined;

  const waitingDays =
    !e.matched_at && e.payment_status === "PAID" && e.payment_email_sent_at
      ? Math.floor((Date.now() - new Date(e.payment_email_sent_at).getTime()) / 86400000)
      : 0;

  const noClassLinkDays =
    e.approval_status === "APPROVED" && e.matched_at && !e.class_link_sent_at
      ? Math.floor((Date.now() - new Date(e.matched_at).getTime()) / 86400000)
      : 0;

  const egyptMissingPaymentMethod =
    e.currency === "EGP" &&
    !e.payment_method &&
    (e.approval_status === "PENDING_PAYMENT" || e.approval_status === "UNDER_REVIEW");

  // Email history panel
  type EmailLog = { id: string; template: string; status: string; created_at: string; error?: string | null };
  const [logsOpen, setLogsOpen] = useState(false);
  const [logs, setLogs] = useState<EmailLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const toggleLogs = useCallback(async () => {
    if (!logsOpen && logs.length === 0) {
      setLogsLoading(true);
      const email = e.profiles?.email;
      if (email) {
        const { data, error } = await supabase
          .from("email_logs")
          .select("id, template, status, created_at, error")
          .eq("to_email", email)
          .order("created_at", { ascending: false })
          .limit(20);
        if (error) console.error("Failed to load email logs:", error);
        setLogs((data as EmailLog[]) ?? []);
      }
      setLogsLoading(false);
    }
    setLogsOpen(o => !o);
  }, [logsOpen, logs.length, e.profiles?.email]);

  const statusColor = (s: string) => {
    if (s === "delivered") return "text-green-600";
    if (s === "failed" || s === "bounced" || s === "complained") return "text-red-600";
    return "text-muted-foreground";
  };

  return (
    <Card className={isSelected ? "ring-2 ring-primary/50 animate-flash-bg" : ""}>
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            {isActionableTab && (
              <Checkbox
                checked={isSelected}
                onCheckedChange={(checked) => onToggleSelect(e.id, !!checked)}
                className="mt-1 shrink-0"
                aria-label={`Select enrollment for ${e.profiles?.name || e.profiles?.email}`}
              />
            )}
            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-foreground">{e.profiles?.name || "Unknown"} — {e.profiles?.email}</p>
                {e.negative_since && (
                  <Badge variant="destructive" className="text-[11px] h-5 px-1.5 shrink-0">
                    Overdue {overdueDays}d
                  </Badge>
                )}
                {waitingDays > 0 && (
                  <Badge variant="outline" className="text-[11px] h-5 px-1.5 shrink-0 border-amber-400 text-amber-700 bg-amber-50 dark:text-amber-400 dark:border-amber-600 dark:bg-amber-950/20">
                    Waiting {waitingDays}d
                  </Badge>
                )}
                {noClassLinkDays >= 3 && (
                  <Badge variant="outline" className="text-[11px] h-5 px-1.5 shrink-0 border-red-400 text-red-700 bg-red-50 dark:text-red-400 dark:border-red-600 dark:bg-red-950/20">
                    No link! {noClassLinkDays}d
                  </Badge>
                )}
                {(e.id === "4d2d9f54-1848-4ba5-b3ba-07235aa81fa2" || e.id === "e50c8646-7187-48ee-a3d1-e4f2c64c72f2") && (
                  <Badge variant="outline" className="text-[11px] h-5 px-1.5 shrink-0 border-slate-400 text-slate-700 bg-slate-50 dark:text-slate-400 dark:border-slate-600 dark:bg-slate-950/20">
                    TBA
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {e.plan_type} · {e.duration}mo · {e.classes_included} classes · {formatMoney(e.amount, e.currency)} · Ref: {e.tx_ref || "—"}
                {e.payment_method && <> · <span className="font-medium">{paymentMethodLabel(e.payment_method)}</span></>}
                {egyptMissingPaymentMethod && (
                  <span className="inline-flex items-center gap-1.5 ml-2">
                    <Badge variant="outline" className="text-xs border-amber-400 text-amber-700 bg-amber-50">
                      ⚠ Missing payment method
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-6 text-xs border-amber-400 text-amber-700 hover:bg-amber-50"
                      disabled={isSendingReminder}
                      onClick={() => onSendPaymentMethodReminder(e)}
                    >
                      {isSendingReminder ? "Sending…" : "Send Reminder"}
                    </Button>
                  </span>
                )}
                {e.payment_date && <> · Paid: {e.payment_date}</>}
                {e.due_at && e.approval_status === "PENDING_PAYMENT" && <> · Due: {new Date(e.due_at).toLocaleString()}</>}
              </p>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Unit price:</span>
                {editingPrice !== undefined ? (
                  <Input
                    type="number"
                    className="h-7 w-24"
                    min="0.01"
                    max="10000"
                    step="0.01"
                    value={editingPrice}
                    onChange={(ev) => onChangeEditPrice(e.id, ev.target.value)}
                  />
                ) : (
                  <span className="text-sm font-medium text-foreground">{formatMoney(e.unit_price, e.currency)}</span>
                )}
              </div>

              {e.plan_type === "group" && (
                <div className="space-y-2 pt-2 border-t border-border">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground shrink-0">Level:</span>
                    {resolvedLevelFallback ? (
                      <Badge variant="outline">{resolvedLevelFallback.replace(/_/g, " ")}</Badge>
                    ) : (
                      <Badge variant="destructive" className="text-xs">Missing level</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm text-muted-foreground shrink-0">{seatGroup && !preferredDay ? "Group:" : "Day:"}</span>
                    {preferredDay ? (
                      <Badge variant="secondary" className="text-xs">{preferredDay}</Badge>
                    ) : seatGroup ? (
                      <Badge variant="secondary" className="text-xs">{seatGroup}</Badge>
                    ) : seatChecked ? (
                      <span className="text-xs text-muted-foreground italic">Not set</span>
                    ) : null}
                    {e.preferred_time && <span className="text-xs text-muted-foreground">· {e.preferred_time}</span>}
                    {e.timezone && !seatGroup && <span className="text-xs text-muted-foreground">· {e.timezone.replace(/_/g, " ")}</span>}
                  </div>
                  {missingSchedule && (
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge variant="destructive" className="text-xs flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" /> Legacy / Missing registration schedule
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 text-xs"
                        onClick={() => onRequestResubmission(e)}
                      >
                        Request Resubmission
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {e.approval_status === "APPROVED" && (e.preferred_day || (e.preferred_days && e.preferred_days.length > 0)) && (
                <p className="text-xs text-muted-foreground">
                  📅 {e.preferred_day || e.preferred_days?.join(", ")} {e.preferred_time ? `· ${e.preferred_time}` : ""}
                </p>
              )}
              <p className="text-xs text-muted-foreground">{new Date(e.created_at).toLocaleString()}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={e.payment_provider === "stripe" ? "default" : "secondary"}>
                {e.payment_provider === "stripe" ? "Stripe" : "Manual"}
              </Badge>
              <Badge variant={e.approval_status === "APPROVED" ? "default" : e.approval_status === "REJECTED" ? "destructive" : "secondary"}>
                {e.approval_status}
              </Badge>
              {isUnpaidApproved && (
                <Badge
                  variant="outline"
                  className="border-amber-400 text-amber-700 bg-amber-50 dark:text-amber-400 dark:border-amber-600 dark:bg-amber-950/20"
                  title={`Payment status: ${e.payment_status}`}
                >
                  UNPAID
                </Badge>
              )}
              <Button
                variant="outline"
                size="sm"
                disabled={!hasReceipt}
                className={hasReceipt
                  ? "border-green-400 text-green-700 hover:bg-green-50 dark:text-green-400 dark:border-green-600 dark:hover:bg-green-950/30"
                  : approveBlockedNoReceipt && isActionableStatus
                    ? "border-amber-400 text-amber-700 bg-amber-50 dark:text-amber-400 dark:border-amber-600 cursor-not-allowed"
                    : "opacity-50 cursor-not-allowed"
                }
                title={hasReceipt ? "View payment receipt" : approveBlockedNoReceipt && isActionableStatus ? "Receipt required before approval" : "No receipt uploaded yet"}
                onClick={() => onViewReceipt(e)}
              >
                <Eye className="h-4 w-4 mr-1" />
                {hasReceipt ? "Receipt ✓" : approveBlockedNoReceipt && isActionableStatus ? "⚠ Receipt Missing" : "No Receipt"}
              </Button>
              {isActionableStatus && (
                <>
                  <Button size="sm" variant="outline" onClick={() => onStartEditPrice(e)}>
                    <Pencil className="h-4 w-4 mr-1" /> Edit
                  </Button>
                  {needsSeatLookup && isRenewal ? (
                    <ConfirmRenewalButton enrollmentId={e.id} />
                  ) : e.plan_type === "group" ? (
                    <Button
                      size="sm"
                      disabled={!canApprove}
                      title={approveBlockReason}
                      onClick={() => onApproveAndMatch(e)}
                    >
                      <Check className="h-4 w-4 mr-1" /> Approve
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      disabled={!canApprove}
                      title={approveBlockReason}
                      onClick={() => onApprove(e)}
                    >
                      <Check className="h-4 w-4 mr-1" /> Approve
                    </Button>
                  )}
                  <Button size="sm" variant="destructive" onClick={() => onReject(e)}>
                    <X className="h-4 w-4 mr-1" /> Reject
                  </Button>
                </>
              )}
              {e.approval_status === "APPROVED" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="border-blue-400 text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:border-blue-600 dark:hover:bg-blue-950/30"
                  onClick={() => onSendClassLink(e)}
                  title="Send class meeting link to this student"
                >
                  <Link className="h-4 w-4 mr-1" /> Send Class Link
                </Button>
              )}
              {e.payment_status === "PAID" && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs text-muted-foreground hover:text-foreground"
                  title="Resend payment confirmed email"
                  onClick={() => onResendPaymentEmail(e)}
                >
                  <Mail className="h-3.5 w-3.5 mr-1" /> Resend ✉
                </Button>
              )}
              {e.approval_status === "APPROVED" && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs text-muted-foreground hover:text-foreground"
                  title="Resend approval email"
                  onClick={() => onResendApprovalEmail(e)}
                >
                  <Mail className="h-3.5 w-3.5 mr-1" /> Resend ✅
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="text-xs text-green-600 hover:text-green-700 hover:bg-green-50"
                title="Open WhatsApp with pre-composed message"
                onClick={() => {
                  const msg = encodeURIComponent(
                    e.approval_status === "APPROVED"
                      ? `مرحباً ${e.profiles?.name || ""}، تم قبول تسجيلك في KLovers. هل تحتاج أي مساعدة قبل حصتك الأولى؟`
                      : `مرحباً ${e.profiles?.name || ""}، فريق KLovers معك. هل تحتاج مساعدة بخصوص تسجيلك؟`
                  );
                  window.open(`https://wa.me/?text=${msg}`, "_blank", "noopener,noreferrer");
                }}
              >
                <span style={{fontSize: "14px"}}>💬</span>
              </Button>
              {e.approval_status === "APPROVED" && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      <Undo2 className="h-4 w-4 mr-1" /> Revert
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Revert approval?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will move the enrollment back to Pending and deduct {e.classes_included} credits from the student.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onRevert(e)}>Revert</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="sm" variant="ghost" aria-label="Delete enrollment">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete enrollment?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete this enrollment record for {e.profiles?.name || "this student"}.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(e.id)}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      <div className="border-t border-border pt-2 mt-2">
        <button
          type="button"
          aria-expanded={logsOpen}
          className="flex items-center gap-1 rounded-sm text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          onClick={toggleLogs}
        >
          <Mail className="h-3 w-3" />
          Email history
          {logsOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
        {logsOpen && (
          <div className="mt-2 space-y-1">
            {logsLoading && <p className="text-xs text-muted-foreground" role="status">Loading…</p>}
            {!logsLoading && logs.length === 0 && <p className="text-xs text-muted-foreground italic" role="status">No logs found.</p>}
            {logs.map(log => (
              <div key={log.id} className="flex items-center gap-2 text-xs">
                <span className="text-muted-foreground w-36 shrink-0">{new Date(log.created_at).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                <span className="font-mono text-foreground">{log.template}</span>
                <span className={statusColor(log.status)}>{log.status}</span>
                {log.error && <span className="text-red-500 truncate max-w-[160px]" title={log.error}>{log.error}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
      </CardContent>
    </Card>
  );
}

// Shallow memoization: re-renders only when the enrollment object, selection,
// editing-price value, or sending-reminder flag change. Callback identity is
// assumed to be stable-ish across renders (the parent re-creates them, but
// the common case where *other* rows change will bail out).
export const EnrollmentCard = memo(EnrollmentCardInner, (a, b) => {
  return (
    a.enrollment === b.enrollment &&
    a.isActionableTab === b.isActionableTab &&
    a.isSelected === b.isSelected &&
    a.editingPrice === b.editingPrice &&
    a.isSendingReminder === b.isSendingReminder &&
    a.resolvedLevelFallback === b.resolvedLevelFallback
  );
});
