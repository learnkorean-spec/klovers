import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAssignTelegramGroup } from "@/hooks/admin/useTelegramGroup";

/**
 * Gives a private student her own Telegram group from the pool of empty groups
 * titled "FREE ...". Paying does this by itself; this is for students who paid
 * before it existed, or when no group was free at the time.
 */
export const TelegramGroupButton = ({ studentId, studentName }: { studentId: string; studentName: string }) => {
  const assign = useAssignTelegramGroup();
  return (
    <Button
      variant="outline"
      size="sm"
      className="h-8"
      disabled={assign.isPending}
      onClick={() => assign.mutate({ studentId, studentName })}
      title="Give her a Telegram group and send her the invite link"
    >
      <Users className="h-3.5 w-3.5 mr-1" /> Telegram group
    </Button>
  );
};
