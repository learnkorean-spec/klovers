import { useGameText } from "@/i18n/useGameText";
import { de } from "@/i18n/deRuntime";
import { leagueName } from "@/lib/dashboardLocale";
import { useEffect, useState, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, BookOpen, Languages, MessageSquare, Lightbulb, FileText, CheckCircle2, Zap, Eye, EyeOff, Volume2, PenLine, Gamepad2, RotateCcw, AlertTriangle, Star, Check, X } from "lucide-react";
import { bookWorld } from "@/constants/bookWorlds";
import KoreanWritingTest from "@/components/KoreanWritingTest";
import { cn } from "@/lib/utils";
import { useGamification } from "@/hooks/useGamification";
import { useSpeech } from "@/hooks/useSpeech";
import VisualVocabScene from "@/components/VisualVocabScene";
import { MissionStartBanner, XpBadge, LeagueProgressBar, LessonProgressDots } from "@/components/GamificationUI";
import { isCheckpointLesson, isBossChallenge, XP_VALUES, getRandomMotivation } from "@/constants/gamification";
import { getWorldForLesson } from "@/constants/worlds";
import { getGrammarMasteryWorldForLesson } from "@/constants/grammarMasteryWorlds";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { MissionCompleteOverlay, XpFloatAnimation, StreakCelebration } from "@/components/XpAnimation";
import { Progress } from "@/components/ui/progress";
import { NextStepCard } from "@/components/NextStepCard";
import { useLessonTitle } from "@/i18n/useLessonTitle";
import { useLessonNotes } from "@/i18n/useLessonNotes";

interface Lesson {
  id: number;
  emoji: string;
  title_en: string;
  title_ko: string;
  description: string;
  title_ar?: string;
  description_ar?: string;
  sort_order: number;
  scene_image_url?: string;
}

interface VocabItem { id: string; korean: string; romanization: string; meaning: string; image_url?: string; }
interface GrammarItem { id: string; title: string; structure: string; explanation: string; examples: { korean: string; english: string }[]; }
interface DialogueLine { id: string; speaker: string; korean: string; romanization: string; english: string; }
interface ExerciseItem { id: string; question: string; options: string[]; correct_index: number; explanation: string; }
interface ReadingItem { id: string; korean_text: string; english_text: string; }

const LessonDetailPage = () => {
  const tg = useGameText();
  const { lessonId, bookId } = useParams();
  const bookSlug = bookId || "korean-1";
  const lessonNum = parseInt(lessonId || "1", 10);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { userId, progress, league, markSectionDone, awardXp, awardBadge, streakCelebration, clearStreakCelebration } = useGamification();
  const { speakKorean, isSpeaking } = useSpeech();
  const { t, language } = useLanguage();
  const lessonText = useLessonTitle();
  const isAr = language === "ar";
  const isId = language === "id";

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const note = useLessonNotes(lesson?.id);
  const lessonTitle = lesson ? lessonText(lesson.title_en, lesson.title_ar) : `Lesson ${lessonNum}`;
  useSEO({
    title: `${lessonTitle} | Korean Textbook`,
    description: (lesson && lessonText(lesson.description, lesson.description_ar)) || `Learn Korean in lesson ${lessonNum} on Klovers. Vocabulary, grammar, dialogues and exercises.`,
    canonical: `https://kloversegy.com/textbook/${bookSlug}/${lessonNum}`,
  });
  const [totalLessons, setTotalLessons] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const [vocab, setVocab] = useState<VocabItem[]>([]);
  const [grammar, setGrammar] = useState<GrammarItem[]>([]);
  const [dialogue, setDialogue] = useState<DialogueLine[]>([]);
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [reading, setReading] = useState<ReadingItem[]>([]);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showResults, setShowResults] = useState<Record<string, boolean>>({});

  // Interactive states
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());
  const [studiedCards, setStudiedCards] = useState<Set<string>>(new Set());
  const [showTranslations, setShowTranslations] = useState(false);
  const [showMissionComplete, setShowMissionComplete] = useState(false);
  const [xpFloat, setXpFloat] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [activeTab, setActiveTab] = useState("vocab");

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      setFetchError(null);
      setSelectedAnswers({});
      setShowResults({});
      setFlippedCards(new Set());
      setStudiedCards(new Set());
      setCorrectCount(0);

      try {
        const baseQuery = supabase.from("textbook_lessons").select("*").eq("sort_order", lessonNum).eq("is_published", true);
        const countQuery = supabase.from("textbook_lessons").select("id", { count: "exact", head: true }).eq("is_published", true);
        const [lessonRes, countRes] = await Promise.all([
          (baseQuery as any).eq("book", bookSlug).maybeSingle(),
          (countQuery as any).eq("book", bookSlug),
        ]);

        if (lessonRes.error) throw lessonRes.error;

        const l = lessonRes.data as unknown as Lesson | null;
        setLesson(l);
        setTotalLessons(countRes.count || 0);

        if (l) {
          const [vRes, gRes, dRes, eRes, rRes] = await Promise.all([
            supabase.from("lesson_vocabulary").select("*").eq("lesson_id", l.id).order("sort_order"),
            supabase.from("lesson_grammar").select("*").eq("lesson_id", l.id).order("sort_order"),
            supabase.from("lesson_dialogues").select("*").eq("lesson_id", l.id).order("sort_order"),
            supabase.from("lesson_exercises").select("*").eq("lesson_id", l.id).order("sort_order"),
            supabase.from("lesson_reading").select("*").eq("lesson_id", l.id).order("sort_order"),
          ]);
          setVocab((vRes.data as unknown as VocabItem[]) || []);
          setGrammar((gRes.data as unknown as GrammarItem[]) || []);
          setDialogue((dRes.data as unknown as DialogueLine[]) || []);
          setExercises((eRes.data as unknown as ExerciseItem[]) || []);
          setReading((rRes.data as unknown as ReadingItem[]) || []);
        }
        setLoading(false);
      } catch (err) {
        setFetchError(err instanceof Error ? err.message : "Failed to load lesson");
        setLoading(false);
      }
    };
    fetchAll();
  }, [lessonNum, bookSlug]);

  const handleAnswer = (exerciseId: string, optionIndex: number, correctIndex: number) => {
    if (showResults[exerciseId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [exerciseId]: optionIndex }));
    setShowResults((prev) => ({ ...prev, [exerciseId]: true }));
    if (optionIndex === correctIndex) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleMarkDone = useCallback(async (section: "vocab_done" | "grammar_done" | "dialogue_done" | "exercises_done" | "reading_done" | "writing_done") => {
    if (!lesson || !userId) {
      toast({ title: t("textbook.signInRequired"), description: t("textbook.signInRequiredDesc"), variant: "destructive" });
      return;
    }

    const lp = progress.lessonProgress[lesson.id];
    if (lp?.[section]) return;

    await markSectionDone(lesson.id, section);

    const xpMap: Record<string, number> = {
      vocab_done: XP_VALUES.vocab,
      grammar_done: XP_VALUES.grammar,
      dialogue_done: XP_VALUES.dialogue,
      exercises_done: XP_VALUES.exercise,
      reading_done: XP_VALUES.reading,
      writing_done: XP_VALUES.writing,
    };

    setXpFloat(xpMap[section]);
    setTimeout(() => setXpFloat(null), 1600);

    // Award perfect_exercise badge if all exercise answers were correct
    if (section === "exercises_done" && exercises.length > 0 && correctCount === exercises.length) {
      await awardBadge("perfect_exercise");
    }

    // Check if chapter just completed
    const allDone = ["vocab_done", "grammar_done", "dialogue_done", "exercises_done", "reading_done", "writing_done"]
      .every(s => s === section ? true : lp?.[s as keyof typeof lp]);

    if (allDone) {
      // Boss challenge: award badge + 25 XP bonus
      if (isBossChallenge(lesson.sort_order)) {
        await awardBadge("boss_slayer");
        await awardXp(lesson.id, "bonus");
      }
      setTimeout(() => setShowMissionComplete(true), 800);
    }

    toast({
      title: `+${xpMap[section]} XP earned!`,
      description: getRandomMotivation(),
    });
  }, [lesson, userId, progress, markSectionDone, awardXp, awardBadge, exercises, correctCount, toast, t]);

  const toggleFlip = (id: string) => {
    setFlippedCards((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setStudiedCards((prev) => new Set(prev).add(id));
  };

  const lp = lesson ? progress.lessonProgress[lesson.id] : undefined;

  // Calculate section completion for progress bar
  const sectionsDone = lp
    ? [lp.vocab_done, lp.grammar_done, lp.dialogue_done, lp.exercises_done, lp.reading_done, (lp as any).writing_done].filter(Boolean).length
    : 0;
  const sectionProgress = (sectionsDone / 6) * 100;

  if (fetchError) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main id="main-content" className="pt-24 pb-16 flex items-center justify-center px-4">
          <div className="text-center space-y-4 max-w-sm">
            <AlertTriangle className="h-10 w-10 mx-auto text-destructive" />
            <h1 className="font-semibold text-foreground">{isAr ? "تعذّر تحميل الدرس" : de("Couldn't load this lesson")}</h1>
            <p className="text-sm text-muted-foreground">{isAr ? "تأكد من اتصالك بالإنترنت ثم حاول مرة أخرى." : de("Check your connection and try again.")}</p>
            <Button onClick={() => window.location.reload()} variant="outline">{isAr ? "تحديث" : de("Refresh")}</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main id="main-content" className="pt-24 pb-16 container mx-auto px-4 max-w-3xl">
          <Skeleton className="h-8 w-48 mb-4" />
          <Skeleton className="h-12 w-96 mb-2" />
          <Skeleton className="h-6 w-32 mb-8" />
          <Skeleton className="h-12 w-full mb-6" />
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        </main>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main id="main-content" className="pt-24 pb-16 container mx-auto px-4 max-w-3xl text-center">
          <p className="text-muted-foreground text-lg">{t("textbook.lessonNotFound")}</p>
          <Link to={`/textbook/${bookSlug}`} className="text-foreground underline decoration-klovers-yellow decoration-2 mt-4 inline-block">{t("textbook.backToLessons")}</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const boss = isBossChallenge(lesson.sort_order);
  const checkpoint = isCheckpointLesson(lesson.sort_order);
  const world = bookSlug === "grammar-mastery"
    ? (() => { const gw = getGrammarMasteryWorldForLesson(lesson.sort_order); return { name: gw.name, nameAr: gw.name, emoji: gw.emoji }; })()
    : getWorldForLesson(lesson.sort_order);

  const sectionLabels: Record<string, string> = {
    vocab_done: t("textbook.vocabulary"),
    grammar_done: t("textbook.grammar"),
    dialogue_done: t("textbook.dialogue"),
    exercises_done: t("textbook.exercises"),
    reading_done: t("textbook.reading"),
    writing_done: isAr ? "الكتابة" : isId ? "Menulis" : de("Writing"),
  };

  const SectionDoneButton = ({ section }: { section: "vocab_done" | "grammar_done" | "dialogue_done" | "exercises_done" | "reading_done" }) => {
    const label = sectionLabels[section];
    if (!userId) {
      return (
        <p className="mt-4 text-sm text-muted-foreground">
          <Link to={`/login?redirect=/textbook/${bookSlug}/${lessonNum}`} className="text-foreground underline decoration-klovers-yellow decoration-2">{t("textbook.signIn")}</Link> {t("textbook.signInToTrack")}
        </p>
      );
    }
    const done = lp?.[section];
    return (
      <Button
        onClick={() => handleMarkDone(section)}
        disabled={!!done}
        variant={done ? "secondary" : "default"}
        size="lg"
        className={cn("mt-6 gap-2 w-full sm:w-auto", done && "opacity-70")}
      >
        {done ? <CheckCircle2 className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
        {done ? `${label} ${t("textbook.sectionComplete")}` : `${t("textbook.complete")} ${label} ${t("textbook.completeAndEarnXp")}`}
      </Button>
    );
  };

  // Quiz score display
  const quizTotal = exercises.length;
  const allAnswered = quizTotal > 0 && Object.keys(showResults).length === quizTotal;
  const quizScore = allAnswered ? Math.round((correctCount / quizTotal) * 100) : 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* XP Float Animation */}
      {xpFloat !== null && <XpFloatAnimation xp={xpFloat} />}
      {streakCelebration !== null && <StreakCelebration currentStreak={streakCelebration} onContinue={clearStreakCelebration} />}

      {/* Mission Complete Overlay */}
      {showMissionComplete && (
        <MissionCompleteOverlay
          lessonTitle={lessonText(lesson.title_en, lesson.title_ar)}
          xpEarned={XP_VALUES.chapter}
          onContinue={() => {
            setShowMissionComplete(false);
            if (lessonNum < totalLessons) navigate(`/textbook/${bookSlug}/${lessonNum + 1}`);
          }}
        />
      )}

      <main id="main-content" className="pt-24 pb-16 container mx-auto px-4 max-w-3xl">
        {/* Back link with world context */}
        <div className="flex items-center gap-2 mb-6">
     <Link to={`/textbook/${bookSlug}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-4 w-4" /> {t("textbook.allMissions")}
          </Link>
          <span className="text-muted-foreground">·</span>
          <span className="text-sm text-muted-foreground">{lessonText(world.name, world.nameAr)}</span>
        </div>

        {/* Mission Start Banner */}
        <MissionStartBanner
          lessonNum={lesson.sort_order}
          title={lessonText(lesson.title_en, lesson.title_ar)}
          description={lessonText(lesson.description, lesson.description_ar)}
          isBoss={boss}
          isCheckpoint={checkpoint}
        />

        {/* Lesson header */}
        <div className="flex items-start gap-4 mb-4">
          {/* World mode: the lesson carries its book's world (constants/bookWorlds.ts); replaces lesson.emoji. */}
          {(() => {
            const bw = bookWorld(bookSlug);
            return (
              <img
                src={bw.image}
                alt={isAr ? bw.altAr : de(bw.altEn)}
                title={isAr ? `${bw.worldAr} · ${bw.sceneAr}` : `${bw.worldEn} · ${bw.sceneEn}`}
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                className="mt-1 h-14 w-20 shrink-0 rounded-xl border border-border object-cover"
              />
            );
          })()}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">{t("textbook.missionLabel")} {lesson.sort_order}</p>
            <h1 className="break-words text-2xl font-bold text-foreground [hyphens:auto] sm:text-3xl md:text-4xl">{lessonText(lesson.title_en, lesson.title_ar)}</h1>
            <p className="text-muted-foreground text-lg">{lesson.title_ko}</p>
          </div>
        </div>

        {/* Progress & XP */}
        {userId && (
          <div className="mb-6 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3">
                <XpBadge xp={progress.totalXp} />
                <span className="text-xs text-muted-foreground">{leagueName(league, isAr ? "ar" : "en")}</span>
              </div>
              {lp && <LessonProgressDots progress={lp} />}
            </div>
            {/* Section progress bar */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{sectionsDone}/6</span>
              <Progress value={sectionProgress} className="h-2 flex-1" />
              {sectionProgress === 100 && <Star className="h-4 w-4 fill-klovers-yellow text-charcoal dark:text-klovers-yellow" aria-hidden="true" />}
            </div>
          </div>
        )}

        {lp?.chapter_completed && (
          <div className="rounded-xl border-2 border-klovers-green bg-klovers-green/10 dark:bg-klovers-green/5 p-4 mb-6 text-center">
            <span className="mx-auto mb-1 grid h-9 w-9 place-items-center rounded-full bg-klovers-green text-charcoal"><Star className="h-5 w-5" aria-hidden="true" /></span>
            <p className="font-bold text-foreground">{t("textbook.missionComplete")}</p>
            <p className="text-sm text-muted-foreground">{getRandomMotivation()}</p>
          </div>
        )}
        {lp?.chapter_completed && (
          <div className="mb-6">
            <NextStepCard completedType="lesson" lessonSection={activeTab} />
          </div>
        )}

        {/* Visual Vocabulary Scene */}
        <VisualVocabScene
          lessonId={lesson.id}
          title={lessonText(lesson.title_en, lesson.title_ar)}
          titleKo={lesson.title_ko}
          sceneImageUrl={lesson.scene_image_url}
          vocab={vocab}
          isAdmin={false}
        />

        <Tabs dir={isAr ? "rtl" : "ltr"} value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-8 grid h-auto w-full grid-cols-3 gap-1 sm:grid-cols-6">
            <TabsTrigger value="vocab" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-klovers-yellow data-[state=active]:text-charcoal data-[state=active]:ring-1 data-[state=active]:ring-charcoal/15">
              <BookOpen className="h-4 w-4 hidden sm:block" /> {t("textbook.vocab")}
              {lp?.vocab_done && <CheckCircle2 className="h-3 w-3" />}
            </TabsTrigger>
            <TabsTrigger value="grammar" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-klovers-yellow data-[state=active]:text-charcoal data-[state=active]:ring-1 data-[state=active]:ring-charcoal/15">
              <Languages className="h-4 w-4 hidden sm:block" /> {t("textbook.grammar")}
              {lp?.grammar_done && <CheckCircle2 className="h-3 w-3" />}
            </TabsTrigger>
            <TabsTrigger value="dialogue" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-klovers-yellow data-[state=active]:text-charcoal data-[state=active]:ring-1 data-[state=active]:ring-charcoal/15">
              <MessageSquare className="h-4 w-4 hidden sm:block" /> {t("textbook.dialogue")}
              {lp?.dialogue_done && <CheckCircle2 className="h-3 w-3" />}
            </TabsTrigger>
            <TabsTrigger value="exercises" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-klovers-yellow data-[state=active]:text-charcoal data-[state=active]:ring-1 data-[state=active]:ring-charcoal/15">
              <Lightbulb className="h-4 w-4 hidden sm:block" /> {t("textbook.exercises")}
              {lp?.exercises_done && <CheckCircle2 className="h-3 w-3" />}
            </TabsTrigger>
            <TabsTrigger value="reading" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-klovers-yellow data-[state=active]:text-charcoal data-[state=active]:ring-1 data-[state=active]:ring-charcoal/15">
              <FileText className="h-4 w-4 hidden sm:block" /> {t("textbook.reading")}
              {lp?.reading_done && <CheckCircle2 className="h-3 w-3" />}
            </TabsTrigger>
            <TabsTrigger value="writing" className="gap-1.5 text-xs sm:text-sm data-[state=active]:bg-klovers-yellow data-[state=active]:text-charcoal data-[state=active]:ring-1 data-[state=active]:ring-charcoal/15">
              <PenLine className="h-4 w-4 hidden sm:block" /> {isAr ? "كتابة" : isId ? "Menulis" : de("Writing")}
              {(lp as any)?.writing_done && <CheckCircle2 className="h-3 w-3" />}
            </TabsTrigger>
          </TabsList>

          {/* VOCAB — 3D flip cards */}
          <TabsContent value="vocab">
            {/* Header row */}
            <div className="flex flex-wrap items-center justify-between gap-x-2 mb-2">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-foreground" /> {t("textbook.vocabulary")}
                <span className="whitespace-nowrap text-xs text-muted-foreground">+{XP_VALUES.vocab} XP</span>
              </h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost" size="sm"
                  onClick={() => { setFlippedCards(new Set()); setStudiedCards(new Set()); }}
                  className="gap-1.5 text-xs"
                  title={isAr ? "إعادة كل البطاقات" : de("Reset all cards")}
                  aria-label={isAr ? "إعادة كل البطاقات" : de("Reset all cards")}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost" size="sm"
                  onClick={() => setShowTranslations(!showTranslations)}
                  className="gap-1.5 text-xs"
                >
                  {showTranslations ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {showTranslations ? (isAr ? "إخفاء الكل" : isId ? "Sembunyikan semua" : de("Hide all")) : (isAr ? "إظهار الكل" : isId ? "Tampilkan semua" : de("Show all"))}
                </Button>
              </div>
            </div>

            {/* Studied progress bar */}
            {vocab.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>{isAr ? "المفردات المدروسة" : isId ? "Kartu yang dipelajari" : de("Cards studied")}</span>
                  <span className="font-semibold">{studiedCards.size} / {vocab.length}</span>
                </div>
                <Progress value={(studiedCards.size / vocab.length) * 100} className="h-1.5" />
              </div>
            )}

            {vocab.length === 0 ? (
              <p className="text-muted-foreground">{t("textbook.noVocab")}</p>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {vocab.map((v) => {
                    const isFlipped = flippedCards.has(v.id) || showTranslations;
                    const isStudied = studiedCards.has(v.id);
                    return (
                      <div
                        key={v.id}
                        onClick={() => toggleFlip(v.id)}
                        style={{ perspective: '1000px', cursor: 'pointer' }}
                        className="select-none"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && toggleFlip(v.id)}
                        aria-label={`${v.korean}: ${isFlipped ? tg(v.meaning) : isAr ? "اضغط لعرض المعنى" : de("Tap to reveal")}`}
                      >
                        <div
                          style={{
                            transformStyle: 'preserve-3d',
                            transition: 'transform 0.45s ease',
                            transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                            position: 'relative',
                            height: '200px',
                          }}
                        >
                          {/* Front — Picture Dictionary */}
                          <div
                            style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                            className={cn(
                              "absolute inset-0 rounded-xl border flex flex-col items-center justify-center gap-2 p-4 overflow-hidden",
                              isStudied ? "border-klovers-green bg-ivory dark:bg-card" : "border-border bg-card hover:border-klovers-yellow hover:shadow-md"
                            )}
                          >
                            {isStudied && <span className="absolute top-2 right-2 z-10 grid h-5 w-5 place-items-center rounded-full bg-klovers-green text-charcoal"><Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" /></span>}
                            {/* Image */}
                            {v.image_url && (
                              <img
                                src={v.image_url}
                                alt={v.korean}
                                className="w-24 h-24 object-cover rounded-lg"
                                loading="lazy"
                              />
                            )}
                            <p className="text-xl font-bold text-foreground text-center">{v.korean}</p>
                            <p className="text-xs italic text-muted-foreground">{v.romanization}</p>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                speakKorean(v.korean);
                              }}
                              disabled={isSpeaking}
                              className="gap-1 text-xs mt-1"
                              title={isAr ? "استمع إلى النطق" : de("Hear pronunciation")}
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                              {isAr ? "استماع" : isId ? "Dengar" : de("Hear")}
                            </Button>
                            <p className="text-xs text-muted-foreground mt-0.5">{isAr ? "الضغط للكشف" : isId ? "Ketuk untuk mengungkap" : de("Tap to reveal")}</p>
                          </div>
                          {/* Back — Meaning */}
                          <div
                            style={{
                              backfaceVisibility: 'hidden',
                              WebkitBackfaceVisibility: 'hidden',
                              transform: 'rotateY(180deg)',
                            }}
                            className="absolute inset-0 rounded-xl border-2 border-klovers-yellow bg-ivory dark:bg-card flex flex-col items-center justify-center gap-2 p-4"
                          >
                            <p className="text-lg font-bold text-foreground text-center">{tg(v.meaning)}</p>
                            <p className="text-sm italic text-muted-foreground">{v.romanization}</p>
                            <p className="text-sm text-foreground font-medium mt-1 text-center">{v.korean}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Practice with Games */}
                <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
                  <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2 text-sm">
                    <Gamepad2 className="h-4 w-4 text-foreground" />
                    {isAr ? "التدرّب بالألعاب" : isId ? "Berlatih dengan Permainan" : de("Practice with Games")}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" asChild className="gap-1.5 text-xs">
                      <Link to="/games">{isAr ? "مطابقة" : isId ? "Cocokkan Ingatan" : de("Memory Match")}</Link>
                    </Button>
                    <Button size="sm" variant="outline" asChild className="gap-1.5 text-xs">
                      <Link to="/games">{isAr ? "ترتيب الكلمات" : isId ? "Acak Kata" : de("Word Scramble")}</Link>
                    </Button>
                    <Button size="sm" variant="outline" asChild className="gap-1.5 text-xs">
                      <Link to="/games">{isAr ? "كل الألعاب" : isId ? "Semua Permainan" : de("All Games")}</Link>
                    </Button>
                  </div>
                </div>

                <div className="mt-4">
                  <SectionDoneButton section="vocab_done" />
                </div>
              </>
            )}
          </TabsContent>

          {/* GRAMMAR */}
          <TabsContent value="grammar">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <Languages className="h-5 w-5 text-foreground" /> {t("textbook.grammar")}
              <span className="text-xs text-muted-foreground ms-auto">+{XP_VALUES.grammar} XP</span>
            </h2>
            {grammar.length === 0 ? (
              <p className="text-muted-foreground">{t("textbook.noGrammar")}</p>
            ) : (
              <>
                <div className="space-y-6">
                  {grammar.map((g, gi) => (
                    <div key={g.id} className="rounded-xl border border-border bg-card p-5">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-klovers-yellow text-charcoal font-bold shadow-sm border border-charcoal/15">{gi + 1}</span>
                        <h3 className="text-lg font-bold text-foreground"><bdi>{note(g.title)}</bdi></h3>
                      </div>
                      {g.structure && (
                        <p className="text-sm font-semibold text-foreground bg-ivory dark:bg-muted inline-block px-3 py-1.5 rounded-lg mb-3 border border-klovers-yellow"><bdi>{note(g.structure)}</bdi></p>
                      )}
                      <p className="text-sm text-muted-foreground mb-4">{note(g.explanation)}</p>
                      {g.examples?.length > 0 && (
                        <div className="space-y-2 bg-muted/30 rounded-lg p-3">
                          {g.examples.map((ex, i) => (
                            <div key={i} className="border-s-2 border-klovers-yellow ps-3">
                              <p className="text-sm font-medium text-foreground"><bdi>{ex.korean}</bdi></p>
                              <p className="text-xs text-muted-foreground">{note(ex.english)}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <SectionDoneButton section="grammar_done" />
              </>
            )}
          </TabsContent>

          {/* DIALOGUE - Enhanced chat-style */}
          <TabsContent value="dialogue">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-foreground" /> {t("textbook.dialogue")}
              <span className="text-xs text-muted-foreground ms-auto">+{XP_VALUES.dialogue} XP</span>
            </h2>
            {dialogue.length === 0 ? (
              <p className="text-muted-foreground">{t("textbook.noDialogue")}</p>
            ) : (
              <>
                <div className="space-y-3">
                  {dialogue.map((d, di) => {
                    const isEven = di % 2 === 0;
                    return (
                      <div
                        key={d.id}
                        className={cn("flex", isEven ? "justify-start" : "justify-end")}
                      >
                        <div className={cn(
                          "max-w-[80%] rounded-2xl p-4",
                          isEven
                            ? "rounded-tl-sm bg-card border border-border"
                            : "rounded-tr-sm bg-ivory dark:bg-muted border border-klovers-yellow"
                        )}>
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <p className="text-xs font-bold text-foreground uppercase">{d.speaker}</p>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => speakKorean(d.korean)}
                              disabled={isSpeaking}
                              className="gap-1 text-xs h-6 w-6 p-0 flex-shrink-0"
                              title={isAr ? "استمع إلى النطق" : de("Hear pronunciation")}
                            >
                              <Volume2 className="h-3 w-3" />
                            </Button>
                          </div>
                          <p className="text-foreground font-medium text-lg"><bdi>{d.korean}</bdi></p>
                          {d.romanization && <p className="text-xs italic text-muted-foreground mt-0.5"><bdi>{d.romanization}</bdi></p>}
                          <p className="text-sm text-muted-foreground mt-1.5 border-t border-border/50 pt-1.5">{note(d.english)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <SectionDoneButton section="dialogue_done" />
              </>
            )}
          </TabsContent>

          {/* EXERCISES - Enhanced with score */}
          <TabsContent value="exercises">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-foreground" /> {t("textbook.exercises")}
                <span className="whitespace-nowrap text-xs text-muted-foreground">+{XP_VALUES.exercise} XP</span>
              </h2>
              {allAnswered && (
                <div className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold border border-black/10",
                  quizScore >= 80 ? "bg-klovers-green text-charcoal"
                    : quizScore >= 50 ? "bg-klovers-yellow text-charcoal"
                    : "border border-charcoal/15 bg-ivory text-charcoal dark:bg-muted dark:text-foreground"
                )}>
                  {quizScore}%
                </div>
              )}
            </div>
            {exercises.length === 0 ? (
              <p className="text-muted-foreground">{t("textbook.noExercises")}</p>
            ) : (
              <>
                {/* Progress indicator */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs text-muted-foreground">{Object.keys(showResults).length}/{quizTotal}</span>
                  <Progress value={(Object.keys(showResults).length / quizTotal) * 100} className="h-1.5 flex-1" />
                </div>

                <div className="space-y-6">
                  {exercises.map((ex, idx) => (
                    <div key={ex.id} className={cn(
                      "rounded-xl border bg-card p-5 transition-all",
                      showResults[ex.id]
                        ? selectedAnswers[ex.id] === ex.correct_index
                          ? "border-klovers-green"
                          : "border-[#FF3131]/60"
                        : "border-border"
                    )}>
                      <p className="font-medium text-foreground mb-3">{idx + 1}. {note(ex.question)}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {ex.options.map((opt, oi) => {
                          const selected = selectedAnswers[ex.id] === oi;
                          const revealed = showResults[ex.id];
                          const isCorrect = oi === ex.correct_index;
                          return (
                            <button
                              key={oi}
                              onClick={() => handleAnswer(ex.id, oi, ex.correct_index)}
                              disabled={revealed}
                              className={cn("focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background", 
                                "text-start px-4 py-3 rounded-lg border text-sm transition-all",
                                revealed && isCorrect && "border-klovers-green bg-klovers-green/15 text-foreground font-medium",
                                revealed && selected && !isCorrect && "border-[#FF3131] bg-[#FF3131]/10 text-foreground",
                                !revealed && "border-border hover:border-klovers-yellow hover:bg-klovers-yellow/10 text-foreground",
                                revealed && !selected && !isCorrect && "opacity-40"
                              )}
                            >
                              <span className="inline-flex items-center gap-2">
                                <span className="w-6 h-6 rounded-full border inline-flex items-center justify-center text-xs font-bold flex-shrink-0">
                                  {String.fromCharCode(65 + oi)}
                                </span>
                                <bdi>{note(String(opt))}</bdi>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {showResults[ex.id] && ex.explanation && (
                        <div className={cn(
                          "mt-3 p-3 rounded-lg text-sm",
                          selectedAnswers[ex.id] === ex.correct_index
                            ? "bg-klovers-green/10 text-foreground"
                            : "bg-[#FF3131]/10 text-foreground"
                        )}>
                          {selectedAnswers[ex.id] === ex.correct_index
                            ? <Check className="me-1.5 inline h-4 w-4 rounded-full bg-klovers-green p-0.5 align-[-3px] text-charcoal" strokeWidth={3} aria-hidden="true" />
                            : <X className="me-1.5 inline h-4 w-4 rounded-full bg-[#FF3131] p-0.5 align-[-3px] text-charcoal" strokeWidth={3} aria-hidden="true" />}
                          {note(ex.explanation)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Score summary */}
                {allAnswered && (
                  <div className="mt-6 rounded-xl border border-border bg-card p-5 text-center">
                    <p className="text-3xl font-bold text-foreground mb-1">{correctCount}/{quizTotal}</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      {quizScore >= 80 ? (isAr ? "ممتاز! أداء رائع!" : isId ? "Luar biasa! Kerja bagus!" : de("Excellent! Great job!"))
                        : quizScore >= 50 ? (isAr ? "جيد! مراجعة الأخطاء تثبّت الدرس" : isId ? "Bagus! Tinjau kesalahanmu" : de("Good! Review your mistakes"))
                        : (isAr ? "مراجعة الدرس، ثم محاولة جديدة" : isId ? "Tinjau lagi dan coba sekali lagi" : de("Review and try again"))}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedAnswers({});
                        setShowResults({});
                        setCorrectCount(0);
                      }}
                    >
                      <RotateCcw className="me-1 h-4 w-4" aria-hidden="true" />{isAr ? "إعادة المحاولة" : isId ? "Coba Lagi Kuis" : de("Retry Quiz")}
                    </Button>
                  </div>
                )}

                <SectionDoneButton section="exercises_done" />
              </>
            )}
          </TabsContent>

          {/* READING */}
          <TabsContent value="reading">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-foreground" /> {t("textbook.reading")}
              <span className="text-xs text-muted-foreground ms-auto">+{XP_VALUES.reading} XP</span>
            </h2>
            {reading.length === 0 ? (
              <p className="text-muted-foreground">{t("textbook.noReading")}</p>
            ) : (
              <>
                <div className="space-y-6">
                  {reading.map((r) => (
                    <div key={r.id} className="rounded-xl border border-border bg-card p-5">
                      <p className="text-foreground text-lg leading-relaxed whitespace-pre-wrap mb-3"><bdi>{r.korean_text}</bdi></p>
                      <hr className="border-border mb-3" />
                      <p className="text-sm text-muted-foreground whitespace-pre-wrap">{note(r.english_text)}</p>
                    </div>
                  ))}
                </div>
                <SectionDoneButton section="reading_done" />
              </>
            )}
          </TabsContent>

          {/* WRITING - Korean Typing Test */}
          <TabsContent value="writing">
            <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
              <PenLine className="h-5 w-5 text-foreground" /> {isAr ? "تمرين الكتابة" : isId ? "Latihan Menulis" : de("Writing Practice")}
              <span className="text-xs text-muted-foreground ms-auto">+{XP_VALUES.writing} XP</span>
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              {isAr
                ? "اختبار مهارات الكتابة بالكورية: كتابة الكلمات والجمل باستخدام لوحة المفاتيح الكورية."
                : isId
                ? "Uji kemampuan mengetik bahasa Koreamu! Ketik kata dan kalimat menggunakan keyboard Korea."
                : de("Test your Korean typing skills! Type words and sentences using a Korean keyboard.")}
            </p>
            <KoreanWritingTest
              vocab={vocab}
              dialogue={dialogue}
              lessonTitle={lessonText(lesson.title_en, lesson.title_ar)}
              onComplete={(score, total) => {
                if (score > 0) {
                  handleMarkDone("writing_done");
                }
              }}
            />
            <SectionDoneButton section={"writing_done" as any} />
          </TabsContent>
        </Tabs>

        {/* Games XP Banner */}
        <Link
          to="/games"
          className="group flex items-center gap-4 rounded-xl border-2 border-klovers-yellow bg-ivory hover:bg-klovers-yellow/20 dark:bg-card dark:hover:bg-klovers-yellow/10 p-4 mt-10 transition-all"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-klovers-yellow text-charcoal"><Gamepad2 className="h-6 w-6" aria-hidden="true" /></span>
          <div className="flex-1">
            <p className="font-bold text-foreground">
              {isAr ? "مزيد من النقاط" : isId ? "Dapatkan Lebih Banyak XP!" : de("Earn More XP!")}
            </p>
            <p className="text-sm text-muted-foreground">
              {isAr ? "ألعاب المفردات والهانغول تعزّز التعلّم" : isId ? "Mainkan permainan kosakata & Hangul untuk mempercepat belajarmu" : de("Play vocab & Hangul games to boost your learning")}
            </p>
          </div>
          <span className="text-foreground font-semibold text-sm group-hover:underline">
            {isAr ? "اللعب الآن" : isId ? "Main Sekarang →" : de("Play Now →")}
          </span>
        </Link>

        {/* Prev / Next navigation */}
        <div className="flex justify-between items-center mt-6 pt-6 border-t border-border">
          {lessonNum > 1 ? (
           <Link to={`/textbook/${bookSlug}/${lessonNum - 1}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              <ChevronLeft className="h-4 w-4" /> {t("textbook.previousMission")}
            </Link>
          ) : <span />}
          {lessonNum < totalLessons ? (
            <Link to={`/textbook/${bookSlug}/${lessonNum + 1}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
              {t("textbook.nextMission")} <ChevronRight className="h-4 w-4" />
            </Link>
          ) : <span />}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default LessonDetailPage;
