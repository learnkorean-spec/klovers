import KloverIcon, { type KloverIconName } from "@/components/KloverIcon";
import { useTr } from "./teachCopy";
import { toArabicDigits } from "@/lib/trustFigures";

/** The four stages from applying to teaching. Shared by the homepage and the application page. */
export default function TeacherPath({ layout = "column" }: { layout?: "column" | "row" }) {
  const { tr } = useTr();
  const num = (n: number) => tr(`${n}`, toArabicDigits(n), `${n}`);
  const stages: { icon: KloverIconName; title: string; body: string }[] = [
    {
      icon: "game-topik-sheet", title: tr("Apply", "التقديم", "Lamar"),
      body: tr("Four short steps, about 3 minutes.", "أربع خطوات قصيرة في نحو ٣ دقائق.", "Empat langkah singkat, sekitar 3 menit."),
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
  // Row: the homepage strip. Phones get titles only, so four stages stay one short block.
  if (layout === "row") {
    return (
      <ol className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4 md:gap-8">
        {stages.map((s, i) => (
          <li key={s.icon} className="flex items-center gap-3 md:block">
            <KloverIcon name={s.icon} className="h-12 w-12 md:mb-3 md:h-16 md:w-16" />
            <span>
              <span className="block text-sm font-bold text-foreground md:text-base">{num(i + 1)}. {s.title}</span>
              <span className="mt-1 hidden text-sm leading-relaxed text-muted-foreground md:block">{s.body}</span>
            </span>
          </li>
        ))}
      </ol>
    );
  }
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
