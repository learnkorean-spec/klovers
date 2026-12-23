import { useId, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { subjectSuggestions } from "@/lib/teacherSubjects";
import { useTr } from "./teachCopy";

/** Type any language or subject, with suggestions in the visitor's language. */
export default function SubjectField({
  value, onChange, onSubmit, button, label,
}: { value: string; onChange: (v: string) => void; onSubmit: () => void; button: ReactNode; label: string }) {
  const { tr, language } = useTr();
  const id = useId();
  // The list is built on first focus, so the homepage does not pay for it.
  const [open, setOpen] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-foreground">{label}</label>
      <div className="flex gap-2">
        <Input
          id={id} list={`${id}-list`} value={value} maxLength={60} autoComplete="off" enterKeyHint="go"
          onFocus={() => setOpen(true)} onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.preventDefault(); onSubmit(); } }}
          placeholder={tr("French, Mathematics, Design…", "الفرنسية، الرياضيات، التصميم…", "Prancis, Matematika, Desain…")}
          className="h-12 min-w-0 flex-1 rounded-xl border-2 bg-card text-base"
        />
        <datalist id={`${id}-list`}>
          {open && subjectSuggestions(language).map((s) => <option key={s.en} value={s.label} />)}
        </datalist>
        {button}
      </div>
    </div>
  );
}
