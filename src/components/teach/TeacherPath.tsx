import KloverIcon, { type KloverIconName } from "@/components/KloverIcon";
import { useTr } from "./teachCopy";

/** The four stages from applying to teaching. Shared by the homepage and the application page. */
export default function TeacherPath() {
  const { tr } = useTr();
  const stages: { icon: KloverIconName; title: string; body: string }[] = [
    {
      icon: "game-topik-sheet", title: tr("Apply", "التقديم", "Lamar"),
      body: tr("Four short steps, about 3 minutes.", "أربع خطوات قصيرة في نحو 3 دقائق.", "Empat langkah singkat, sekitar 3 menit."),
    },
    {
      icon: "chat-annyeong", title: tr("We read it and reply", "نقرأ الطلب ونرد", "Kami baca dan balas"),
      body: tr("Follow it from your own private link.", "المتابعة من رابط خاص.", "Pantau lewat tautan pribadi Anda."),
    },
    {
      icon: "learn", title: tr("Get ready", "الاستعداد", "Persiapan"),
      body: tr("New teachers watch a class first. Experienced teachers go straight to a practice class.",
        "المعلم الجديد يشاهد حصة أولًا، وصاحب الخبرة ينتقل مباشرة إلى حصة تجريبية.",
        "Pengajar baru menonton kelas dulu. Yang berpengalaman langsung ke kelas latihan."),
    },
    {
      icon: "live-classes", title: tr("Teach live", "التدريس المباشر", "Mengajar langsung"),
      body: tr("Online classes, group or private.", "حصص أونلاين، جماعية أو فردية.", "Kelas online, grup atau privat."),
    },
  ];
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute bottom-8 top-8 w-0.5 bg-klovers-yellow start-[27px]" />
      <ol className="relative space-y-6">
      {stages.map((s) => (
        <li key={s.icon} className="relative flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-klovers-yellow bg-ivory">
            <KloverIcon name={s.icon} className="h-10 w-10" />
          </span>
          <span className="pt-1">
            <span className="block text-base font-bold text-foreground">{s.title}</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-muted-foreground">{s.body}</span>
          </span>
        </li>
      ))}
      </ol>
    </div>
  );
}
