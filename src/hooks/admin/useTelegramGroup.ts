/**
 * Gives a private student her own Telegram group (edge function
 * telegram-private-group). The bot cannot create groups, so Re keeps a few
 * empty ones titled "FREE 1", "FREE 2" ... with the bot as admin; this hands
 * the next one to a student who has paid.
 */
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export interface AssignGroupResult {
  status: "assigned" | "relinked" | "already" | "has_group" | "no_free_group" | "cannot_invite" | "error";
  group?: string;
  invite_link?: string;
  sent_via?: "telegram" | "manual";
  message?: string;
  free_left?: number;
  detail?: string;
}

export async function assignTelegramGroup(teacherStudentId: string, auto: boolean): Promise<AssignGroupResult> {
  const { data, error } = await supabase.functions.invoke("telegram-private-group", {
    body: { action: "assign", teacher_student_id: teacherStudentId, auto },
  });
  if (!error) return data as AssignGroupResult;
  // 409s carry a readable status in the body; supabase-js hides it in context.
  try {
    const body = await (error as { context?: Response }).context?.json();
    if (body?.status) return body as AssignGroupResult;
    return { status: "error", detail: body?.error ?? error.message };
  } catch {
    return { status: "error", detail: error.message };
  }
}

/** Tells Re what happened, in a sentence, for either the button or the payment flow. */
export function reportAssignResult(r: AssignGroupResult, studentName: string, auto: boolean) {
  switch (r.status) {
    case "assigned":
    case "relinked":
      toast({
        title: `Telegram group ready for ${studentName}`,
        description: r.sent_via === "telegram"
          ? "The invite link went to her Telegram."
          : "She is not on the bot yet. The invite message is copied: paste it to her.",
      });
      break;
    case "no_free_group":
      toast({
        title: "No free Telegram group",
        description: `Create a group named FREE, add the bot as admin (Change group info and Invite users via link), then press Telegram group on ${studentName}'s card.`,
        variant: "destructive",
      });
      break;
    case "cannot_invite":
      toast({
        title: "The bot cannot invite in that group",
        description: "Make the bot admin with Invite users via link.",
        variant: "destructive",
      });
      break;
    case "has_group":
      if (!auto) toast({ title: `${studentName} already has a Telegram group` });
      break;
    case "already":
      break;
    default:
      if (!auto) toast({ title: "Could not give a Telegram group", description: r.detail, variant: "destructive" });
  }
}

export function useAssignTelegramGroup() {
  return useMutation({
    mutationFn: async ({ studentId }: { studentId: string; studentName: string }) =>
      assignTelegramGroup(studentId, false),
    onSuccess: async (r, { studentName }) => {
      if (r.message && r.sent_via === "manual") {
        try {
          await navigator.clipboard.writeText(r.message);
        } catch { /* the toast still says what to do; the link is in the Telegram notice to Re */ }
      }
      reportAssignResult(r, studentName, false);
    },
  });
}

/** Sends a new student her first bundle on Telegram. Silent: the bundle is already saved. */
export async function sendFirstBundle(teacherStudentId: string): Promise<void> {
  await supabase.functions.invoke("telegram-private-group", {
    body: { action: "bundle", teacher_student_id: teacherStudentId },
  });
}
