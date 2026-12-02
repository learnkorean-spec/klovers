import { useState } from "react";
import { useSEO } from "@/hooks/useSEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Send, MessageCircle, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { LEVELS } from "@/constants/levels";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import StoryMoment from "@/components/StoryMoment";
import { trackAndOpenWhatsApp } from "@/lib/leadTracking";

/**
 * Public "Teach with Klovers" application page — linked from the homepage's
 * JoinOurTeam section. Writes to `teacher_applications`
 * (supabase/migrations/20261021113000_teacher_applications.sql), a public
 * anon-insertable intake table, separate from the admin-only `teachers`
 * roster. An admin reviews submissions and creates a `teachers` row from
 * TeacherOnboardingManager.tsx on acceptance — nothing here touches that
 * table directly.
 *
 * Follows ContactPage.tsx's established failure discipline: a failed submit
 * never clears the form or claims success, and always leaves a WhatsApp
 * fallback with everything the applicant already typed, so nothing is lost
 * if the database write fails.
 */
const MESSAGE_MAX = 500;

const TeachWithUsPage = () => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const { toast } = useToast();

  useSEO({
    title: isAr ? "التدريس مع كلوفرز" : isId ? "Mengajar Bersama Klovers" : "Teach With Klovers",
    description: isAr
      ? "انضم أو انضمي لفريق تدريس اللغة الكورية في كلوفرز. قدّم طلبك الآن عبر كل المستويات من الهانغول حتى المستوى السادس."
      : isId
      ? "Bergabunglah dengan tim pengajar bahasa Korea di Klovers. Lamar sekarang untuk mengajar level apa pun, dari Hangul hingga Level 6."
      : "Join the Korean teaching team at Klovers. Apply to teach any level, from Hangul through Level 6.",
    canonical: "https://kloversegy.com/teach-with-us",
  });

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    years_experience: "",
    message: "",
  });
  const [levels, setLevels] = useState<string[]>([]);
  // Honeypot — real visitors never see or fill this field; a bot filling
  // every input on the page will. Caught silently: we just skip the insert
  // and show the same success state, so a bot learns nothing.
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  const toggleLevel = (key: string) => {
    setLevels((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  const buildFallbackMessage = () => {
    const lines = [
      `${isAr ? "طلب تدريس" : isId ? "Lamaran mengajar" : "Teaching application"}`,
      `${isAr ? "الاسم" : isId ? "Nama" : "Name"}: ${form.full_name}`,
      `${isAr ? "البريد الإلكتروني" : isId ? "Email" : "Email"}: ${form.email}`,
    ];
    if (form.phone) lines.push(`${isAr ? "الهاتف" : isId ? "Telepon" : "Phone"}: ${form.phone}`);
    if (levels.length) lines.push(`${isAr ? "المستويات" : isId ? "Level" : "Levels"}: ${levels.join(", ")}`);
    if (form.years_experience) lines.push(`${isAr ? "سنوات الخبرة" : isId ? "Pengalaman" : "Experience"}: ${form.years_experience}`);
    if (form.message) lines.push("", form.message);
    return lines.join("\n");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    setSending(true);
    setFailed(false);

    // Honeypot tripped — pretend success, insert nothing.
    if (website.trim().length > 0) {
      setSent(true);
      setSending(false);
      return;
    }

    try {
      const { error } = await supabase.from("teacher_applications").insert({
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
        course_levels: levels,
        years_experience: form.years_experience.trim() || null,
        message: form.message.trim() || null,
      });
      if (error) throw error;

      setSent(true);
      toast({
        title: isAr ? "تم استلام طلبك" : isId ? "Lamaran Anda telah diterima" : "Application received",
        description: isAr ? "سنراجع طلبك ونتواصل معك قريبًا." : isId ? "Kami akan meninjau lamaran Anda dan menghubungi Anda segera." : "We'll review it and get back to you soon.",
      });
    } catch (err) {
      setFailed(true);
      console.error("[teach-with-us] insert failed:", err);
      toast({
        title: isAr ? "تعذّر إرسال الطلب" : isId ? "Lamaran Anda tidak dapat dikirim" : "Could not send your application",
        description: isAr
          ? "طلبك محفوظ ولم يُفقد. يمكنك إرساله عبر واتساب من الزر بالأسفل."
          : isId
          ? "Tidak ada yang hilang. Kirim lewat WhatsApp menggunakan tombol di bawah."
          : "Nothing was lost — send it on WhatsApp using the button below.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="min-h-screen">
        <Header />
        <main id="main-content" className="pt-16">
          <section className="py-24 bg-background">
            <div className="container mx-auto px-4 max-w-lg text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
                <CheckCircle2 className="h-8 w-8 text-primary" />
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-foreground mb-3">
                {isAr ? "تم استلام طلبك" : isId ? "Lamaran Anda telah diterima" : "Application received"}
              </h1>
              <p className="text-muted-foreground">
                {isAr
                  ? "شكرًا لاهتمامك بالتدريس مع كلوفرز. سنراجع طلبك ونتواصل معك قريبًا."
                  : isId
                  ? "Terima kasih atas minat Anda mengajar bersama Klovers. Kami akan meninjau lamaran Anda dan menghubungi Anda segera."
                  : "Thanks for your interest in teaching with Klovers. We'll review your application and reach out soon."}
              </p>
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main id="main-content" className="pt-16">
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-10 max-w-2xl mx-auto">
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground mb-4">
                {isAr ? "التدريس مع كلوفرز" : isId ? "Mengajar Bersama Klovers" : "Teach With Klovers"}
              </h1>
              <p className="text-muted-foreground">
                {isAr
                  ? "نتوسّع عبر كل المستويات من الهانغول حتى المستوى السادس، ونرحّب بمعلمين ومعلمات جدد. أخبرنا عن نفسك أدناه."
                  : isId
                  ? "Kami sedang berkembang di setiap level, dari Hangul hingga Level 6, dan menyambut pengajar baru. Ceritakan tentang diri Anda di bawah ini."
                  : "We're expanding across every level, from Hangul through Level 6, and welcome new teachers. Tell us about yourself below."}
              </p>
            </div>

            <div className="max-w-lg mx-auto">
              <Card className="border-border">
                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Honeypot field — visually hidden, never tabbable. */}
                    <div className="absolute w-px h-px overflow-hidden" aria-hidden="true" style={{ clip: "rect(0,0,0,0)" }}>
                      <label htmlFor="teach-website">Website</label>
                      <input
                        id="teach-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    <div>
                      <label htmlFor="teach-name" className="text-sm font-medium text-foreground mb-1 block">
                        {isAr ? "الاسم الكامل" : isId ? "Nama lengkap" : "Full name"}
                      </label>
                      <Input
                        id="teach-name"
                        autoComplete="name"
                        value={form.full_name}
                        onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="teach-email" className="text-sm font-medium text-foreground mb-1 block">
                        {isAr ? "البريد الإلكتروني" : isId ? "Email" : "Email"}
                      </label>
                      <Input
                        id="teach-email"
                        type="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="teach-phone" className="text-sm font-medium text-foreground mb-1 block">
                        {isAr ? "رقم الهاتف (اختياري)" : isId ? "Nomor telepon (opsional)" : "Phone (optional)"}
                      </label>
                      <Input
                        id="teach-phone"
                        type="tel"
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      />
                    </div>

                    <div>
                      <span className="text-sm font-medium text-foreground mb-2 block">
                        {isAr ? "أي المستويات يمكنك تدريسها؟" : isId ? "Level mana yang bisa Anda ajar?" : "Which levels can you teach?"}
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {LEVELS.map((l) => (
                          <label
                            key={l.key}
                            className="flex items-center gap-2 text-sm text-foreground rounded-lg border border-border px-3 py-2 cursor-pointer hover:border-primary/50"
                          >
                            <Checkbox
                              checked={levels.includes(l.key)}
                              onCheckedChange={() => toggleLevel(l.key)}
                            />
                            {isAr ? l.shortLabel_ar : l.shortLabel}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="teach-experience" className="text-sm font-medium text-foreground mb-1 block">
                        {isAr ? "سنوات الخبرة في التدريس" : isId ? "Tahun pengalaman mengajar" : "Years of teaching experience"}
                      </label>
                      <Input
                        id="teach-experience"
                        autoComplete="off"
                        placeholder={isAr ? "مثال: ٣ سنوات" : isId ? "contoh: 3 tahun" : "e.g. 3 years"}
                        value={form.years_experience}
                        onChange={(e) => setForm({ ...form, years_experience: e.target.value })}
                      />
                    </div>

                    <div>
                      <label htmlFor="teach-message" className="text-sm font-medium text-foreground mb-1 block">
                        {isAr ? "نبذة عنك (اختياري)" : isId ? "Ceritakan tentang diri Anda (opsional)" : "Tell us about yourself (optional)"}
                      </label>
                      <Textarea
                        id="teach-message"
                        rows={5}
                        maxLength={MESSAGE_MAX}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                      />
                    </div>

                    <Button type="submit" className="w-full gap-2" disabled={sending}>
                      <Send className="h-4 w-4" />
                      {sending ? (isAr ? "جارٍ الإرسال…" : isId ? "Mengirim…" : "Sending…") : isAr ? "إرسال الطلب" : isId ? "Kirim Lamaran" : "Submit Application"}
                    </Button>

                    {failed && (
                      <div role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4 space-y-3">
                        <p className="text-sm text-foreground">
                          {isAr
                            ? "تعذّر الإرسال عبر الموقع، وطلبك لم يُفقد. يمكنك إرساله الآن عبر واتساب."
                            : isId
                            ? "Mengirim lewat situs tidak berhasil. Tidak ada yang hilang. Kirim lewat WhatsApp sekarang."
                            : "Sending through the site didn't work. Nothing was lost — send it on WhatsApp now."}
                        </p>
                        <button
                          type="button"
                          onClick={() => trackAndOpenWhatsApp(`${WHATSAPP_BASE}?text=${encodeURIComponent(buildFallbackMessage())}`, { cta_label: "teach_with_us_fallback" })}
                          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          <MessageCircle className="h-4 w-4" />
                          {isAr ? "إرسال عبر واتساب" : isId ? "Kirim lewat WhatsApp" : "Send on WhatsApp"}
                        </button>
                      </div>
                    )}
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>
        {/* Story (canon guard: real teachers are never replaced by story
            characters; Adam and Lina appear here as learners). */}
        <StoryMoment
          image="/assets/cluby/online-class.webp"
          width={1058}
          height={960}
          alt={isAr ? "آدم ولينا في حصة كورية مباشرة أونلاين" : isId ? "Adam dan Lina dalam kelas bahasa Korea langsung secara online" : "Adam and Lina in a live online Korean class"}
          eyebrow={isAr ? "حكاية كلوفرز" : isId ? "Kisah Klovers" : "The Klovers story"}
          title={isAr ? "خلف كل حكاية، معلّم حقيقي" : isId ? "Di balik setiap kisah, ada pengajar sungguhan" : "Behind every story, a real teacher"}
          body={isAr
            ? "آدم ولينا وكلوبي هم حكاية كلوفرز، لكن من يعلّم هو معلّم حقيقي في حصة مباشرة. انضم إلينا وكن أنت هذا المعلّم."
            : isId
            ? "Adam, Lina dan Cluby adalah kisah Klovers, tetapi yang mengajar selalu pengajar sungguhan dalam kelas langsung. Bergabunglah dan jadilah pengajar itu."
            : "Adam, Lina and Cluby are the Klovers story, but the person who teaches is always a real teacher in a live class. Join us and be that teacher."}
        />
      </main>
      <Footer />
    </div>
  );
};

export default TeachWithUsPage;
