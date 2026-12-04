import { Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { joinLinkFor } from "@/lib/joinLink";

/** Copies the class's direct invitation link (/join/<level>-<day>). */
const JoinLinkButton = ({ level, dayOfWeek, label = "Invite link" }: { level: string | null | undefined; dayOfWeek: number | null | undefined; label?: string }) => {
  const url = joinLinkFor(level, dayOfWeek);
  if (!url) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Invitation link copied", description: url });
    } catch {
      window.prompt("Copy the invitation link", url);
    }
  };
  return (
    <Button type="button" variant="outline" size="sm" className="h-7 gap-1 px-2 text-[11px]" onClick={copy} title={url}>
      <Link2 className="h-3.5 w-3.5" /> {label}
    </Button>
  );
};

export default JoinLinkButton;
