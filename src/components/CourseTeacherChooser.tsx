import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { COURSE_LANGUAGES, type CourseLanguage } from "@/lib/courses";
import { de, deT } from "@/i18n/deRuntime";
import rehamPhoto from "@/assets/reham-teacher.jpg";

type Teacher = { id: string; name: string; name_ar: string | null; photo_url: string | null };

/** Shown if the list cannot be loaded, so there is always a teacher to see. */
const REHAM: Teacher = {
  id: "00000000-0000-4000-8000-000000000001", name: "Reham", name_ar: "ريهام", photo_url: rehamPhoto,
};

/** The first two choices of every booking page: which language, which teacher. */
export default function CourseTeacherChooser(
  { course, teacherId, onTeacher }: { course: CourseLanguage; teacherId?: string; onTeacher?: (id: string) => void },
) {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const tr = (en: string, ar: string) => (isAr ? ar : de(en));
  const [teachers, setTeachers] = useState<Teacher[]>([REHAM]);
  const [picked, setPicked] = useState(teacherId ?? REHAM.id);

  useEffect(() => {
    let live = true;
    const load = async () => {
      try {
        const { data, error } = await (supabase as any).rpc("public_teachers", { _language: course });
        if (error) throw error;
        if (!live || !data?.length) return;
        setTeachers(data as Teacher[]);
      } catch (err) {
        console.error("teacher list failed, showing the default teacher", err);
      }
    };
    void load();
    return () => { live = false; };
  }, [course]);

  const selected = teachers.some((t) => t.id === picked) ? picked : teachers[0].id;
  const choose = (id: string) => { setPicked(id); onTeacher?.(id); };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="block">{tr("Language", "اللغة")}</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COURSE_LANGUAGES.map((c) => (
            <Link key={c.key} to={`${isAr ? "/ar" : ""}${c.enrol}`} aria-current={c.key === course ? "true" : undefined}
              className={`flex min-h-11 items-center justify-center rounded-lg border-2 px-3 py-2 text-sm font-semibold ${
                c.key === course ? "border-primary bg-accent" : "border-border hover:border-primary/50"}`}>
              {tr(c.en, c.ar)}
            </Link>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <Label className="block">{tr("Teacher", "المعلّم")}</Label>
        <div className="grid gap-2 sm:grid-cols-2">
          {teachers.map((t) => (
            <button key={t.id} type="button" onClick={() => choose(t.id)} aria-pressed={t.id === selected}
              className={`flex items-center gap-3 rounded-lg border-2 px-3 py-2 text-start ${
                t.id === selected ? "border-primary bg-accent" : "border-border hover:border-primary/50"}`}>
              <img src={t.photo_url || rehamPhoto} alt="" className="h-12 w-12 rounded-full object-cover object-top" />
              <span className="font-semibold text-foreground">
                {isAr ? `المعلّمة ${t.name_ar || t.name}` : deT`Teacher ${t.name}`}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
