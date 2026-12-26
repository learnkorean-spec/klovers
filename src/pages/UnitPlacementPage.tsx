import { de, deT } from "@/i18n/deRuntime";
import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  GraduationCap, ArrowRight, ArrowLeft, Mic, Square, Play, RotateCcw,
  CheckCircle2, AlertCircle, PenLine, Loader2,
} from "lucide-react";
import {
  SEJONG1_SECTIONS, SEJONG1_QUESTIONS, SEJONG1_READING_TEXT,
  SEJONG1_WRITING, SEJONG1_SPEAKING, SEJONG1_MCQ_MAX,
  computeUnitPlacement,
  type SejongSectionId, type SejongQuestion, type UnitPlacementResult,
} from "@/constants/sejong1Placement";

/**
 * Unit placement test for 세종한국어 1 — the book Klovers teaches from.
 *
 * Separate from /placement-test on purpose. That one is public, captures leads
 * and decides a course LEVEL (hangul/l1…l6). This one is login-only and decides
 * which UNIT of Sejong Korean 1 a student starts from, which is a teaching
 * decision rather than a sales one.
 *
 * Multiple choice and reading grade themselves. Writing and speaking are stored
 * for the teacher — nothing tries to grade Korean prose or pronunciation here.
 */

const STORAGE_KEY = "klovers_unit_placement_draft_v1";
const AUDIO_BUCKET = "placement-audio";
/** Sections A–F are the auto-graded steps; writing and speaking follow. */
const MCQ_STEPS = SEJONG1_SECTIONS.length;
const TOTAL_STEPS = MCQ_STEPS + 2;

type Phase = "intro" | "test" | "result";

interface Draft {
  answers: Record<string, number>;
  writing: Record<string, string>;
  step: number;
  startedAt: number;
}

const UnitPlacementPage = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const { toast } = useToast();

  const [phase, setPhase] = useState<Phase>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [writing, setWriting] = useState<Record<string, string>>({});
  const [audio, setAudio] = useState<Record<string, Blob>>({});
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<UnitPlacementResult | null>(null);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const topRef = useRef<HTMLDivElement | null>(null);

  const questionsBySection = useMemo(() => {
    const map = {} as Record<SejongSectionId, SejongQuestion[]>;
    for (const s of SEJONG1_SECTIONS) map[s.id] = [];
    for (const q of SEJONG1_QUESTIONS) map[q.section].push(q);
    return map;
  }, []);

  // ---- draft resume -------------------------------------------------------
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw) as Draft;
      if (!d?.answers || typeof d.step !== "number") return;
      setAnswers(d.answers);
      setWriting(d.writing || {});
      setStep(d.step);
      setStartedAt(d.startedAt || Date.now());
      setPhase("test");
      toast({
        title: isAr ? "تم استئناف الاختبار" : isId ? "Tes dilanjutkan" : de("Test resumed"),
        description: isAr
          ? "استُعيدت الإجابات السابقة. لا تُحفظ التسجيلات الصوتية في المسودة، فيُعاد تسجيلها."
          : isId
          ? "Jawaban sebelumnya telah dipulihkan. Rekaman suara tidak disimpan di draf, jadi perlu direkam ulang."
          : de("Your previous answers were restored. Audio recordings are not kept in the draft."),
      });
    } catch {
      // A corrupt draft is not worth surfacing — start clean.
    }
    // Intentionally runs once; toast/isAr are stable enough for a resume notice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "test") return;
    try {
      const d: Draft = { answers, writing, step, startedAt };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(d));
    } catch {
      // Private mode / quota — the test still works, it just cannot resume.
    }
  }, [answers, writing, step, startedAt, phase]);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step, phase]);

  // ---- audio --------------------------------------------------------------
  const stopRecording = useCallback(() => {
    recorderRef.current?.stop();
    recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    recorderRef.current = null;
    setRecordingId(null);
  }, []);

  useEffect(() => () => stopRecording(), [stopRecording]);

  const startRecording = async (promptId: string) => {
    setMicError(null);
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicError(
        isAr
          ? "هذا المتصفح لا يدعم التسجيل الصوتي. يُترك هذا القسم فارغًا، ويقيّمه فريق التدريس في الحصة."
          : isId
          ? "Browser ini tidak mendukung perekaman suara. Biarkan bagian ini kosong, guru akan menilainya secara langsung."
          : de("This browser cannot record audio. Leave this section empty, your teacher will assess it live."),
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" });
        setAudio((prev) => ({ ...prev, [promptId]: blob }));
      };
      rec.start();
      recorderRef.current = rec;
      setRecordingId(promptId);
    } catch {
      setMicError(
        isAr
          ? "تعذّر الوصول إلى الميكروفون. يلزم السماح للمتصفح باستخدامه، أو ترك هذا القسم ليقيّمه فريق التدريس في الحصة."
          : isId
          ? "Akses mikrofon ditolak. Izinkan di browser-mu, atau lewati bagian ini dan guru akan menilainya secara langsung."
          : de("Microphone access was denied. Allow it in your browser, or skip this section and your teacher will assess it live."),
      );
      setRecordingId(null);
    }
  };

  const playBack = (promptId: string) => {
    const blob = audio[promptId];
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const el = new Audio(url);
    el.onended = () => URL.revokeObjectURL(url);
    void el.play();
  };

  // ---- submit -------------------------------------------------------------
  const submit = async () => {
    if (!user) return;
    setSubmitting(true);
    const res = computeUnitPlacement(answers);
    const attemptId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

    // Upload audio first, then write the row, so a stored row never points at
    // a file that failed to upload.
    const speaking: { id: string; prompt: string; path: string }[] = [];
    for (const p of SEJONG1_SPEAKING) {
      const blob = audio[p.id];
      if (!blob) continue;
      const path = `${user.id}/${attemptId}/${p.id}.webm`;
      const { error } = await supabase.storage
        .from(AUDIO_BUCKET)
        .upload(path, blob, { contentType: blob.type || "audio/webm", upsert: true });
      if (error) {
        // One failed clip must not cost the student the whole attempt.
        continue;
      }
      speaking.push({ id: p.id, prompt: p.ko, path });
    }

    const writingRows = SEJONG1_WRITING
      .filter((p) => (writing[p.id] || "").trim().length > 0)
      .map((p) => ({ id: p.id, prompt: p.ko, text: writing[p.id].trim() }));

    const { error } = await (supabase as any).from("unit_placement_tests").insert({
      id: attemptId,
      user_id: user.id,
      book: "sejong1",
      section_scores: res.sectionScores,
      mcq_score: res.mcqScore,
      start_unit: res.start.key,
      failed_section: res.failedSection,
      suggested_level_key: res.start.levelKey,
      answers,
      writing: writingRows,
      speaking_audio: speaking,
      duration_seconds: Math.round((Date.now() - startedAt) / 1000),
    });

    setSubmitting(false);

    if (error) {
      toast({
        variant: "destructive",
        title: isAr ? "لم يتم الحفظ" : isId ? "Gagal disimpan" : de("Could not save"),
        description: isAr
          ? "النتيجة ظاهرة أدناه، لكن لم يتم حفظها. يمكن إعادة المحاولة أو التقاط صورة للشاشة."
          : isId
          ? "Hasilmu ditampilkan di bawah, tapi tidak tersimpan. Coba lagi, atau ambil tangkapan layar."
          : de("Your result is shown below but was not saved. Try again, or screenshot it."),
      });
    } else {
      try { localStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    }

    setResult(res);
    setPhase("result");
  };

  // ---- guards -------------------------------------------------------------
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const t = (ar: string, en: string, id?: string) => (isAr ? ar : isId && id ? id : de(en));

  // ---- render helpers -----------------------------------------------------
  const renderQuestion = (q: SejongQuestion, index: number) => (
    <div key={q.id} className="space-y-2">
      {q.group && (
        <p className="text-sm font-semibold text-foreground pt-4" dir="ltr">{q.group}</p>
      )}
      {q.bogi && (
        <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-1.5" dir="ltr">
          <p className="text-xs text-muted-foreground">&lt;보기&gt;</p>
          <p className="text-sm">{q.bogi.stem}</p>
          <p className="text-sm">
            {q.bogi.options.map((o, i) => (
              <span key={i} className={cn("mr-4", i === q.bogi!.answerIndex && "font-bold")}>
                {i === q.bogi!.answerIndex ? "❶❷❸❹"[i] : "①②③④"[i]} {o}
              </span>
            ))}
          </p>
        </div>
      )}
      <p className="text-sm font-medium" dir="ltr">
        <span className="text-muted-foreground mr-1.5">{q.id}.</span>
        {q.stem.split("\n").map((line, li) => (
          <span key={li} className={li > 0 ? "block ml-6" : undefined}>{line}</span>
        ))}
      </p>
      {q.hintAr && isAr && (
        <p className="text-xs text-muted-foreground border-r-2 border-primary/40 pr-2" dir="rtl">
          {q.hintAr}
        </p>
      )}
      <RadioGroup
        value={answers[q.id]?.toString()}
        onValueChange={(v) => setAnswers((prev) => ({ ...prev, [q.id]: parseInt(v, 10) }))}
        className="space-y-1.5 ml-1"
        dir="ltr"
      >
        {q.options.map((opt, oi) => (
          <div key={oi} className="flex items-center space-x-3">
            <RadioGroupItem value={oi.toString()} id={`${q.id}-o${oi}`} />
            <Label htmlFor={`${q.id}-o${oi}`} className="cursor-pointer text-sm">
              <span className="text-muted-foreground mr-1 text-xs">{"①②③④"[oi]}</span> {opt}
            </Label>
          </div>
        ))}
      </RadioGroup>
      {index >= 0 && <div className="h-1" />}
    </div>
  );

  const sectionStep = SEJONG1_SECTIONS[step];
  const answeredInStep = sectionStep
    ? questionsBySection[sectionStep.id].filter((q) => answers[q.id] !== undefined).length
    : 0;

  // ---- intro --------------------------------------------------------------
  if (phase === "intro") {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main id="main-content" className="flex-1 container max-w-3xl py-10">
          <Card dir={isAr ? "rtl" : "ltr"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <GraduationCap className="h-6 w-6 text-primary" />
                {t("اختبار تحديد الوحدة", "Unit placement test", "Tes penempatan unit")}
              </CardTitle>
              <p className="text-sm text-muted-foreground" dir="ltr">세종한국어 1 · 예비편 ~ 12과</p>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>
                {t(
                  "يحدد هذا الاختبار وحدة البداية في كتاب 세종한국어 1، ولا يعطي درجة كلية.",
                  "This test decides which unit of Sejong Korean 1 you start from. It is not scored as a single total.",
                  "Tes ini menentukan unit awal di buku Sejong Korean 1. Tidak ada nilai total tunggal.",
                )}
              </p>
              <ul className="space-y-1.5 list-disc ms-5 text-muted-foreground">
                <li>{t("٦ أقسام اختيار من متعدد وقراءة، تتصحح تلقائيًا.", "6 multiple-choice and reading sections, graded automatically.", "6 bagian pilihan ganda dan membaca, dinilai otomatis.")}</li>
                <li>{t("٣ أسئلة كتابة بالكورية، يصحّحها فريق التدريس.", "3 Korean writing questions, marked by your teacher.", "3 soal menulis bahasa Korea, dinilai oleh gurumu.")}</li>
                <li>{t("٥ أسئلة شفهية بالتسجيل الصوتي، يقيّمها فريق التدريس. يمكن تخطيها.", "5 spoken questions recorded with your microphone, assessed by your teacher. You may skip them.", "5 soal lisan yang direkam dengan mikrofonmu, dinilai oleh gurumu. Boleh dilewati.")}</li>
                <li>{t("حوالي ٣٠ دقيقة. يمكن إغلاق الصفحة والعودة لاحقًا، فالإجابات محفوظة.", "About 30 minutes. You can close the page and come back, your answers are saved.", "Sekitar 30 menit. Kamu bisa menutup halaman dan kembali lagi, jawabanmu tersimpan.")}</li>
                <li>{t("دون قاموس أو ترجمة، فالنتيجة الصادقة هي التي تحدد المكان الصحيح.", "No dictionary or translator, an honest result is what puts you in the right place.", "Tanpa kamus atau penerjemah, hasil yang jujur yang menempatkanmu di posisi yang tepat.")}</li>
              </ul>
              <div className="flex gap-2 pt-2">
                <Button onClick={() => { setStartedAt(Date.now()); setPhase("test"); }}>
                  {t("بدء الاختبار", "Start the test", "Mulai tes")}
                  <ArrowRight className={cn("h-4 w-4", isAr ? "mr-2 rotate-180" : "ml-2")} />
                </Button>
                <Button variant="outline" onClick={() => navigate("/dashboard")}>
                  {t("رجوع", "Back", "Kembali")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  // ---- result -------------------------------------------------------------
  if (phase === "result" && result) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main id="main-content" className="flex-1 container max-w-3xl py-10 space-y-4">
          <Card dir={isAr ? "rtl" : "ltr"}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <CheckCircle2 className="h-6 w-6 text-primary" />
                {t("نتيجتك", "Your result", "Hasilmu")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="rounded-xl border border-primary/30 bg-primary/5 p-5 text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  {t("نقطة البداية المناسبة", "Your starting point", "Titik mulaimu")}
                </p>
                <p className="text-2xl font-bold" dir="ltr">{result.start.labelKo}</p>
                <p className="text-sm">{isAr ? result.start.labelAr : de(result.start.labelEn)}</p>
              </div>

              <div>
                <p className="text-sm font-semibold mb-2">
                  {t("تفصيل الأقسام", "Section breakdown", "Rincian bagian")}
                </p>
                <div className="space-y-1.5">
                  {SEJONG1_SECTIONS.map((s) => {
                    const score = result.sectionScores[s.id];
                    const passed = score >= s.pass;
                    const decided = result.failedSection === s.id;
                    return (
                      <div
                        key={s.id}
                        className={cn(
                          "flex items-center justify-between rounded-lg border px-3 py-2 text-sm",
                          decided ? "border-primary bg-primary/5" : "border-border",
                        )}
                      >
                        <span className="flex items-center gap-2">
                          {passed
                            ? <CheckCircle2 className="h-4 w-4 text-charcoal dark:text-foreground shrink-0" />
                            : <AlertCircle className="h-4 w-4 text-wrong shrink-0" />}
                          <span>{isAr ? s.titleAr : de(s.titleEn)}</span>
                        </span>
                        <Badge variant={passed ? "secondary" : "outline"} dir="ltr">
                          {score} / {s.max}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {t(
                    `المجموع التلقائي ${result.mcqScore} من ${SEJONG1_MCQ_MAX} ، لكن نقطة البداية يحددها أول قسم لم يُجتز، لا المجموع.`,
                    deT`Auto-graded total ${result.mcqScore} of ${SEJONG1_MCQ_MAX}, but your starting point comes from the first section you did not pass, not from the total.`,
                    `Total yang dinilai otomatis ${result.mcqScore} dari ${SEJONG1_MCQ_MAX}, tapi titik mulaimu ditentukan oleh bagian pertama yang tidak kamu lulus, bukan dari totalnya.`,
                  )}
                </p>
              </div>

              <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
                <p className="font-semibold mb-1 flex items-center gap-2">
                  <PenLine className="h-4 w-4" />
                  {t("الكتابة والشفهي", "Writing and speaking", "Menulis dan berbicara")}
                </p>
                <p className="text-muted-foreground">
                  {t(
                    "حُفظت الإجابات لفريق التدريس، وسيراجعها ويؤكد نقطة البداية، وقد يعدّلها إذا كان مستوى الإنتاج أضعف أو أقوى من مستوى الفهم.",
                    "Saved for your teacher. They will review them and confirm your starting point, and it can move if your production is weaker or stronger than your comprehension.",
                    "Tersimpan untuk gurumu. Mereka akan meninjaunya dan memastikan titik mulaimu, yang bisa berubah jika kemampuan produksimu lebih lemah atau lebih kuat dari pemahamanmu.",
                  )}
                </p>
              </div>

              <div className="flex gap-2">
                <Button onClick={() => navigate("/dashboard")}>
                  {t("رجوع للوحة التحكم", "Back to dashboard", "Kembali ke dashboard")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  // ---- test ---------------------------------------------------------------
  const isWritingStep = step === MCQ_STEPS;
  const isSpeakingStep = step === MCQ_STEPS + 1;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main id="main-content" className="flex-1 container max-w-3xl py-8 space-y-4">
        <div ref={topRef} />

        <div dir={isAr ? "rtl" : "ltr"} className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">
              {t("اختبار تحديد الوحدة", "Unit placement test", "Tes penempatan unit")}
            </span>
            <span className="text-muted-foreground" dir="ltr">
              {step + 1} / {TOTAL_STEPS}
            </span>
          </div>
          <Progress value={((step + 1) / TOTAL_STEPS) * 100} />
        </div>

        <Card dir={isAr ? "rtl" : "ltr"}>
          <CardHeader className="pb-3">
            {sectionStep && (
              <>
                <CardTitle className="text-lg">
                  {isAr ? sectionStep.titleAr : de(sectionStep.titleEn)}
                </CardTitle>
                <p className="text-xs text-muted-foreground" dir="ltr">{sectionStep.titleKo}</p>
              </>
            )}
            {isWritingStep && (
              <CardTitle className="text-lg">{t("القسم (ز): الكتابة", "Section G: Writing", "Bagian G: Menulis")}</CardTitle>
            )}
            {isSpeakingStep && (
              <CardTitle className="text-lg">{t("القسم (ح): الشفهي", "Section H: Speaking", "Bagian H: Berbicara")}</CardTitle>
            )}
          </CardHeader>

          <CardContent className="space-y-4">
            {/* --- multiple choice / reading --- */}
            {sectionStep && (
              <>
                <p className="text-sm text-muted-foreground">
                  {isAr ? sectionStep.instrAr : de(sectionStep.instrEn)}
                </p>
                {sectionStep.groupKo && (
                  <p className="text-sm font-semibold" dir="ltr">{sectionStep.groupKo}</p>
                )}
                {sectionStep.id === "F" && (
                  <div className="rounded-lg border border-border bg-muted/40 p-4 space-y-1" dir="ltr">
                    {SEJONG1_READING_TEXT.map((line, i) => (
                      <p key={i} className="text-sm leading-relaxed">{line}</p>
                    ))}
                  </div>
                )}
                <div className="space-y-4">
                  {questionsBySection[sectionStep.id].map(renderQuestion)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t(
                    `تمت الإجابة عن ${answeredInStep} من ${questionsBySection[sectionStep.id].length}. الأسئلة الفارغة جزء طبيعي من تحديد المستوى.`,
                    deT`${answeredInStep} of ${questionsBySection[sectionStep.id].length} answered. Leaving questions blank is a normal part of placement.`,
                    `${answeredInStep} dari ${questionsBySection[sectionStep.id].length} terjawab. Membiarkan soal kosong adalah hal yang wajar dalam tes penempatan.`,
                  )}
                </p>
              </>
            )}

            {/* --- writing --- */}
            {isWritingStep && (
              <>
                <p className="text-sm text-muted-foreground">
                  {t(
                    "الكتابة بالكورية. وعند تعذّر الإجابة عن سؤال، يُترك والانتقال إلى التالي.",
                    "Write in Korean. If you cannot answer one, leave it and move on.",
                    "Tulis dalam bahasa Korea. Jika tidak bisa menjawab satu soal, lewati saja dan lanjutkan.",
                  )}
                </p>
                {SEJONG1_WRITING.map((p) => (
                  <div key={p.id} className="space-y-1.5">
                    <p className="text-sm font-medium" dir="ltr">{p.id}. {p.ko}</p>
                    {isAr && <p className="text-xs text-muted-foreground" dir="rtl">{p.ar}</p>}
                    {p.useKo && (
                      <p className="text-xs text-muted-foreground" dir="ltr">※ {p.useKo}</p>
                    )}
                    <Textarea
                      dir="ltr"
                      rows={3}
                      lang="ko"
                      value={writing[p.id] || ""}
                      onChange={(e) => setWriting((prev) => ({ ...prev, [p.id]: e.target.value }))}
                      placeholder="한국어로 쓰세요…"
                    />
                  </div>
                ))}
              </>
            )}

            {/* --- speaking --- */}
            {isSpeakingStep && (
              <>
                <p className="text-sm text-muted-foreground">
                  {t(
                    "تسجيل الإجابة صوتيًا. وإن لم يعمل الميكروفون، يُترك هذا القسم ليقيّمه فريق التدريس في الحصة.",
                    "Record your answer. If your microphone does not work, skip this section, your teacher will assess it live.",
                    "Rekam jawabanmu. Jika mikrofon tidak berfungsi, lewati bagian ini, gurumu akan menilainya secara langsung.",
                  )}
                </p>
                {micError && (
                  <p className="text-sm text-foreground bg-wrong/10 border border-wrong rounded-lg p-3">
                    {micError}
                  </p>
                )}
                {SEJONG1_SPEAKING.map((p) => {
                  const recorded = !!audio[p.id];
                  const isRec = recordingId === p.id;
                  return (
                    <div key={p.id} className="rounded-lg border border-border p-3 space-y-2">
                      <p className="text-sm font-medium" dir="ltr">{p.id}. {p.ko}</p>
                      {isAr && <p className="text-xs text-muted-foreground" dir="rtl">{p.ar}</p>}
                      <div className="flex flex-wrap gap-2">
                        {!isRec ? (
                          <Button
                            type="button"
                            size="sm"
                            variant={recorded ? "outline" : "default"}
                            onClick={() => startRecording(p.id)}
                            disabled={recordingId !== null}
                          >
                            {recorded
                              ? <RotateCcw className="h-3.5 w-3.5 me-1.5" />
                              : <Mic className="h-3.5 w-3.5 me-1.5" />}
                            {recorded ? t("إعادة التسجيل", "Re-record", "Rekam ulang") : t("تسجيل", "Record", "Rekam")}
                          </Button>
                        ) : (
                          <Button type="button" size="sm" variant="destructive" onClick={stopRecording}>
                            <Square className="h-3.5 w-3.5 me-1.5" />
                            {t("إيقاف", "Stop", "Berhenti")}
                          </Button>
                        )}
                        {recorded && !isRec && (
                          <Button type="button" size="sm" variant="ghost" onClick={() => playBack(p.id)}>
                            <Play className="h-3.5 w-3.5 me-1.5" />
                            {t("تشغيل", "Play", "Putar")}
                          </Button>
                        )}
                        {recorded && (
                          <Badge variant="secondary" className="self-center">
                            {t("تم التسجيل", "Recorded", "Terekam")}
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-between gap-2" dir={isAr ? "rtl" : "ltr"}>
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || submitting}
          >
            <ArrowLeft className={cn("h-4 w-4 me-1.5", isAr && "rotate-180")} />
            {t("السابق", "Back", "Kembali")}
          </Button>

          {step < TOTAL_STEPS - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={submitting}>
              {t("التالي", "Next", "Berikutnya")}
              <ArrowRight className={cn("h-4 w-4 ms-1.5", isAr && "rotate-180")} />
            </Button>
          ) : (
            <Button onClick={submit} disabled={submitting || recordingId !== null}>
              {submitting && <Loader2 className="h-4 w-4 me-1.5 animate-spin" />}
              {t("إنهاء وإظهار النتيجة", "Finish and see my result", "Selesai dan lihat hasilku")}
            </Button>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UnitPlacementPage;
