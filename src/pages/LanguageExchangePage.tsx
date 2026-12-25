import { de, deT } from "@/i18n/deRuntime";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { ToastAction } from "@/components/ui/toast";
import {
  Check, Heart, X, Loader2, ShieldAlert, MessageCircle, Clock, Send, ShieldCheck, Share2, Link as LinkIcon, Undo2,
} from "lucide-react";
import {
  EXCHANGE_LANGUAGES,
  EXCHANGE_INTERESTS,
  EXCHANGE_MIN_AGE,
  EXCHANGE_MAX_AGE,
  EXCHANGE_GOALS,
  EXCHANGE_MAX_GOALS,
  EXCHANGE_DAYS,
  EXCHANGE_TIME_BUCKETS,
  EXCHANGE_AVAILABILITY_MIN,
  EXCHANGE_AVAILABILITY_MAX,
  EXCHANGE_GENDERS,
  EXCHANGE_LOOKING_FOR_GENDERS,
  REPORT_REASONS,
  EXCHANGE_AVATAR_STYLES,
  AVATAR_ICON_PREFIX,
  avatarStyleFromValue,
  languageLabel,
  interestLabel,
  goalLabel,
  genderLabel,
  lookingForGenderLabel,
  formatAvailabilitySlot,
  shortTimezoneLabel,
} from "@/constants/languageExchange";
import { AvatarArt } from "@/components/exchange/AvatarArt";
import { ToggleChip } from "@/components/exchange/ToggleChip";
import { CastLine } from "@/components/exchange/CastLine";
import { ExchangeJourneyStrip } from "@/components/exchange/ExchangeJourney";
import { getUserTimezone } from "@/lib/viewerTimezone";
import { rankDeck, sharedLearning } from "@/lib/exchangeMatching";
import { exchangeStep } from "@/lib/exchangeFunnel";

/**
 * Renders a profile's picture as one of the fixed built-in cartoon-character
 * avatars (never a real photo — see the "Avatars only" comment in
 * languageExchange.ts). Any value that isn't a recognized "avatar://<key>"
 * falls back to initials, so a stray/legacy value is never rendered as an
 * <img src=...>.
 */
function ExchangeAvatar({
  avatarUrl,
  name,
  className,
  fill = false,
}: {
  avatarUrl: string | null | undefined;
  name: string;
  className?: string;
  /** Cover the whole panel (the swipe card, whose panel is close to square). */
  fill?: boolean;
}) {
  const style = avatarStyleFromValue(avatarUrl);
  if (style) {
    return (
      <div
        className={className ?? "flex h-full w-full items-center justify-center"}
        style={{ backgroundColor: style.bg }}
      >
        {/* Square, centred: a character portrait must not stretch across the
            wide swipe-card panel (18 Nov 2026). */}
        <AvatarArt avatarKey={style.key} className={fill ? "h-full w-full object-top" : "aspect-square h-full max-w-full"} />
      </div>
    );
  }
  return (
    <div className={className ?? "flex h-full w-full items-center justify-center"}>
      <Avatar className="h-full w-full">
        <AvatarFallback className="text-3xl">{name.slice(0, 2).toUpperCase()}</AvatarFallback>
      </Avatar>
    </div>
  );
}

/**
 * Language Exchange (added 4 Nov 2026, Re's request): an opt-in, swipe-based
 * way for any signed-up visitor — not only enrolled Korean students — to find
 * a partner to practice a language with. Separate feature, separate tables
 * (exchange_profiles / exchange_swipes / exchange_matches / exchange_blocks /
 * exchange_reports — see supabase/migrations/20261104000100_language_exchange_feature.sql),
 * kept off the paid-course `students`/`profiles` tables entirely.
 *
 * `as any` on every `.from("exchange_*")` call: these tables postdate the
 * last `generate_typescript_types` run, matching the existing pattern in e.g.
 * BulkEmailManager.tsx for other tables added after a types refresh.
 *
 * Served at /exchange/app and /ar/exchange/app (App.tsx). /exchange itself
 * is now the PolyglotMatch marketing landing (9 Nov 2026, Re: "must be
 * here") — PolyglotMatchLandingPage.tsx — whose CTAs link down into this
 * page.
 */

interface ExchangeProfileRow {
  user_id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  age: number | null;
  gender: string | null;
  looking_for_gender: string;
  native_languages: string[];
  learning_languages: string[];
  interests: string[];
  goals: string[];
  availability_slots: string[];
  timezone: string | null;
  contact_type: string | null;
  contact_value: string | null;
  is_visible: boolean;
}

// This page is reached only from PolyglotMatchLandingPage (/exchange), and
// stays in that page's dark "night mode" rather than snapping back to the
// bright yellow Klovers chrome (Re, 9 Nov 2026: "must be separated pages
// with the night style") — a slim nav/footer of its own instead of the
// global <Header>/<Footer>, plus `dark` forced on the root so every
// shadcn component here (Tabs, Card, etc.) picks up its dark palette.
function ExchangeAppNav({ isAr }: { isAr: boolean }) {
  const isId = useLanguage().language === "id";
  return (
    <div dir="ltr" className="relative mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4">
      <Link to={isAr ? "/ar/exchange" : "/exchange"} className="flex min-h-11 items-center gap-2.5" aria-label={isAr ? "العودة إلى PolyglotMatch" : isId ? "Kembali ke PolyglotMatch" : de("Back to PolyglotMatch")}>
        <span className="flex h-9 w-9 items-center justify-center pm-fuse rounded-lg text-sm font-extrabold text-[#0C0A16]">P</span>
        <span className="flex flex-col leading-tight">
          <span className="text-[15px] font-extrabold tracking-tight">PolyglotMatch</span>
          <span className="text-[11px] font-bold text-[#FFE600]">{isAr ? "من كلوفرز" : isId ? "dari Klovers" : de("by Klovers")}</span>
        </span>
      </Link>
      <Link to={isAr ? "/ar" : "/"} className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 text-[13px] font-bold text-[#D9D4F0] transition hover:border-white/40">
        {isAr ? "موقع كلوفرز" : isId ? "Situs Klovers" : de("Klovers home")}
      </Link>
    </div>
  );
}

// The same two blurred radial-gradient blobs PolyglotMatchLandingPage uses,
// so a wide viewport doesn't just show a narrow centered column on a flat
// black void (Re, 9 Nov 2026: "must look good for wide screen"). `fixed` so
// it covers the viewport regardless of page scroll height or content width.
function ExchangeAmbientGlow() {
  return (
    <>
      {/* Keyframes for the swipe-deck + match-celebration polish (9 Nov 2026,
          Re: "upscale and make it attractive and interactive"). Scoped by
          name, not by selector, so this is safe to inject from both the
          signed-in and signed-out branches below without clashing. */}
      <style>{`
        @keyframes pm-pop-in { 0% { opacity: 0; transform: scale(0.82); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes pm-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes pm-heart-beat { 0%, 100% { transform: scale(1); } 25% { transform: scale(1.18); } 45% { transform: scale(0.96); } 65% { transform: scale(1.08); } }
        @keyframes pm-ring-pulse { 0% { box-shadow: 0 0 0 0 rgba(255,62,165,0.45); } 100% { box-shadow: 0 0 0 16px rgba(255,62,165,0); } }
        .pm-animate-pop { animation: pm-pop-in 0.35s cubic-bezier(0.2,0.8,0.2,1) both; }
        .pm-animate-float { animation: pm-float 3.2s ease-in-out infinite; }
        .pm-animate-heartbeat { animation: pm-heart-beat 1.1s ease-in-out infinite; }
        .pm-animate-ring { animation: pm-ring-pulse 1.6s ease-out infinite; }
      `}</style>
      <div className="pointer-events-none fixed -top-24 right-[-120px] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,62,165,0.22),transparent_70%)] blur-xl" />
      <div className="pointer-events-none fixed top-[420px] left-[-160px] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(255,230,0,0.12),transparent_70%)] blur-xl" />
    </>
  );
}

function ExchangeAppFooter({ isAr }: { isAr: boolean }) {
  const isId = useLanguage().language === "id";
  return (
    <div className="border-t border-white/[0.08] px-4 py-5 text-center text-[12px] text-[#A79FC9]">
      {isAr ? "PolyglotMatch © ٢٠٢٦، من كلوفرز" : isId ? "PolyglotMatch © 2026, dari Klovers" : de("PolyglotMatch © 2026, by Klovers")}
    </div>
  );
}

/**
 * Short "why you two might click" chips shown on a candidate's card (9 Nov
 * 2026, Re: "push all to 9" — a concrete differentiator HelloTalk/Tandem's
 * plain feed view doesn't surface). Pure function of the two profiles, so
 * it's cheap to recompute per card with no extra fetch.
 */
function getMatchReasons(
  me: ExchangeProfileRow,
  other: ExchangeProfileRow,
  tr: (en: string, ar: string, id?: string) => string,
  isAr: boolean,
  isId: boolean,
): string[] {
  const reasons: string[] = [];

  const sharedInterests = (me.interests ?? []).filter((i) => (other.interests ?? []).includes(i));
  if (sharedInterests.length) {
    reasons.push(`🎨 ${tr("Both into", "كلاكما يحب", "Sama-sama suka")} ${interestLabel(sharedInterests[0], isAr ? "ar" : isId ? "id" : "en")}`);
  }

  const sharedGoals = (me.goals ?? []).filter((g) => (other.goals ?? []).includes(g));
  if (sharedGoals.length) {
    reasons.push(`🎯 ${tr("Same goal", "هدف مشترك", "Tujuan sama")}: ${goalLabel(sharedGoals[0], isAr ? "ar" : isId ? "id" : "en")}`);
  }

  const theySpeakWhatIWantToLearn = (other.native_languages ?? []).some((l) => (me.learning_languages ?? []).includes(l));
  const iSpeakWhatTheyWantToLearn = (me.native_languages ?? []).some((l) => (other.learning_languages ?? []).includes(l));
  if (theySpeakWhatIWantToLearn && iSpeakWhatTheyWantToLearn) {
    reasons.push(`🔄 ${tr("Perfect language fit", "تبادل لغوي مثالي", "Kecocokan bahasa sempurna")}`);
  }

  else {
    // Not an exchange pair, but both on the same road: say so, it is why they are here.
    const same = sharedLearning(me, other);
    if (same.length) {
      reasons.unshift(`📚 ${tr("Both learning", "كلاكما يتعلم", "Sama-sama belajar")} ${languageLabel(same[0], isAr ? "ar" : isId ? "id" : "en")}`);
    }
  }

  return reasons.slice(0, 2);
}

const emptyDraft = (): ExchangeProfileRow => ({
  user_id: "",
  display_name: "",
  avatar_url: null,
  bio: "",
  age: null,
  gender: null,
  looking_for_gender: "any",
  native_languages: [],
  learning_languages: [],
  interests: [],
  goals: [],
  availability_slots: [],
  timezone: null,
  contact_type: null,
  contact_value: "",
  is_visible: true,
});

export default function LanguageExchangePage() {
  const { user, loading: authLoading } = useAuth();
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const tr = (en: string, ar: string, id?: string) => (isAr ? ar : isId && id ? id : de(en));

  useSEO({
    title: tr("Language Exchange | Klovers", "تبادل اللغة | كلوفرز", "Pertukaran Bahasa | Klovers"),
    description: tr("Find a language exchange partner: set your languages and interests, then swipe through profiles.", "ابحث عن شريك لتبادل اللغة: حدّد لغاتك واهتماماتك ثم تصفّح الملفات الشخصية.", "Cari teman pertukaran bahasa: atur bahasa dan minatmu, lalu geser profil."),
    noindex: true,
  });

  const [myProfile, setMyProfile] = useState<ExchangeProfileRow | null>(null);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [tab, setTab] = useState<"discover" | "matches" | "profile">("discover");

  // Load (or notice the absence of) the signed-in visitor's own exchange profile.
  useEffect(() => {
    if (!user) { setProfileLoaded(true); return; }
    let cancelled = false;
    supabase
      .from("exchange_profiles" as any)
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          toast({ title: tr("Couldn't load your profile", "تعذّر تحميل ملفك", "Gagal memuat profilmu"), description: error.message, variant: "destructive" });
        }
        setMyProfile((data as unknown as ExchangeProfileRow) ?? null);
        setProfileLoaded(true);
        if (!data) setTab("profile");
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const signedOut = !authLoading && !user;
  useEffect(() => {
    if (signedOut) exchangeStep("signup_wall");
  }, [signedOut]);

  if (authLoading || (user && !profileLoaded)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return (
      <div dir={isAr ? "rtl" : "ltr"} className="dark pm-night relative min-h-screen flex flex-col overflow-x-hidden bg-background text-foreground">
        <ExchangeAmbientGlow />
        <ExchangeAppNav isAr={isAr} />
        <main className="relative mx-auto w-full max-w-xl flex-1 px-5 pb-24 pt-4 text-center">
          <img
            src="/assets/exchange/exchange-meetup.webp"
            alt={tr("Adam, Lina and Cluby with new friends at a language-exchange meetup", "آدم ولينا وكلوبي مع أصدقاء جدد في لقاء لتبادل اللغة", "Adam, Lina, dan Cluby bersama teman baru di pertemuan pertukaran bahasa")}
            width={1376}
            height={768}
            className="aspect-[16/9] w-full rounded-3xl border border-white/10 object-cover"
          />
          <h1 className="mt-6 text-3xl font-black tracking-tight">
            {tr("Find someone to practice with", "ابحث عن شريك لممارسة اللغة", "Temukan teman untuk berlatih")}
          </h1>
          <ul className="mx-auto mt-5 max-w-sm space-y-3 text-start text-[15px] text-[#D9D4F0]">
            {[
              tr("Make a profile in about a minute", "إنشاء ملف شخصي في دقيقة تقريبًا", "Buat profil dalam sekitar satu menit"),
              tr("See people who share your languages", "عرض أشخاص يشاركونك اللغات نفسها", "Lihat orang dengan bahasa yang sama"),
              tr("Chat here, with an avatar and no phone number", "محادثة هنا بشخصية رمزية ودون رقم هاتف", "Mengobrol di sini dengan avatar, tanpa nomor telepon"),
            ].map((line) => (
              <li key={line} className="flex items-start gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#FFE600]" aria-hidden="true" />
                {line}
              </li>
            ))}
          </ul>
          <div className="mx-auto mt-7 flex max-w-sm flex-col gap-3">
            <Button asChild className="pm-fuse-btn h-12 rounded-full text-base font-extrabold hover:opacity-90">
              <Link to={`/signup?redirect=${encodeURIComponent(isAr ? "/ar/exchange/app" : "/exchange/app")}`}>{tr("Create a free account", "إنشاء حساب مجاني", "Buat akun gratis")}</Link>
            </Button>
            <Button variant="outline" asChild className="h-12 rounded-full text-base">
              <Link to={`/login?redirect=${encodeURIComponent(isAr ? "/ar/exchange/app" : "/exchange/app")}`}>{tr("I have an account", "لديّ حساب", "Saya sudah punya akun")}</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{tr("Free, for ages 16 and over.", "مجاني، لمن هم في سن 16 فأكثر.", "Gratis, untuk usia 16 tahun ke atas.")}</p>
        </main>
        <ExchangeAppFooter isAr={isAr} />
      </div>
    );
  }

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="dark pm-night relative min-h-screen flex flex-col overflow-x-hidden bg-background text-foreground">
      <ExchangeAmbientGlow />
      <ExchangeAppNav isAr={isAr} />
      <main className="relative flex-1 mx-auto w-full max-w-3xl px-4 pb-28 pt-2">
        {myProfile ? (
          <h1 className="sr-only">{tr("Language Exchange", "تبادل اللغة", "Pertukaran Bahasa")}</h1>
        ) : (
          <div className="mb-5 text-center">
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{tr("Create your profile", "أنشئ ملفك الشخصي", "Buat profilmu")}</h1>
            <ExchangeJourneyStrip isAr={isAr} isId={isId} className="mx-auto mt-4 max-w-xl" />
          </div>
        )}

        <Tabs dir={isAr ? "rtl" : "ltr"} value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
          <TabsList className={`${myProfile ? "grid" : "hidden"} h-auto w-full grid-cols-3 rounded-full border border-white/[0.08] bg-white/[0.04] p-1`}>
            {([
              ["discover", tr("Discover", "اكتشاف", "Jelajahi")],
              ["matches", tr("Matches", "التطابقات", "Kecocokan")],
              ["profile", tr("My Profile", "ملفي", "Profil Saya")],
            ] as const).map(([value, label]) => (
              <TabsTrigger
                key={value}
                value={value}
                className="pm-fuse-tab min-h-11 rounded-full font-bold transition-all data-[state=active]:shadow-[0_4px_16px_-4px_rgba(255,62,165,0.6)]"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="discover" className="mt-4">
            {myProfile ? (
              <DiscoverDeck
                myProfile={myProfile}
                isAr={isAr}
                tr={tr}
                onGoToProfile={() => setTab("profile")}
                onGoToMatches={() => setTab("matches")}
              />
            ) : (
              <NeedsProfileNotice tr={tr} onGo={() => setTab("profile")} />
            )}
          </TabsContent>

          <TabsContent value="matches" className="mt-6">
            <MatchesList isAr={isAr} tr={tr} userId={user.id} onGoToDiscover={() => setTab("discover")} />
          </TabsContent>

          <TabsContent value="profile" className="mt-6">
            <ProfileEditor
              userId={user.id}
              accountMeta={user.user_metadata}
              initial={myProfile}
              isAr={isAr}
              tr={tr}
              onSaved={(row) => {
                const isFirst = !myProfile;
                setMyProfile(row);
                toast({ title: tr("Saved", "تم الحفظ", "Tersimpan") });
                // A brand-new profile goes straight to the people, the reason she filled it in.
                if (isFirst) {
                  exchangeStep("profile_created");
                  setTab("discover");
                  window.scrollTo({ top: 0 });
                }
              }}
            />
          </TabsContent>
        </Tabs>
      </main>
      <ExchangeAppFooter isAr={isAr} />
    </div>
  );
}

function NeedsProfileNotice({ tr, onGo }: { tr: (en: string, ar: string, id?: string) => string; onGo: () => void }) {
  return (
    <Card>
      <CardContent className="py-10 text-center">
        <p className="text-muted-foreground">
          {tr("Set up your exchange profile first: it only takes a minute.", "أنشئ ملف التبادل أولًا: الأمر يستغرق دقيقة فقط.", "Buat dulu profil pertukaranmu. Hanya butuh waktu semenit.")}
        </p>
        <Button className="mt-4" onClick={onGo}>
          {tr("Set up my profile", "إعداد ملفي", "Buat profil saya")}
        </Button>
      </CardContent>
    </Card>
  );
}

/* ---------------------------------- Discover ---------------------------------- */

function DiscoverDeck({
  myProfile,
  isAr,
  tr,
  onGoToProfile,
  onGoToMatches,
}: {
  myProfile: ExchangeProfileRow;
  isAr: boolean;
  tr: (en: string, ar: string, id?: string) => string;
  onGoToProfile?: () => void;
  onGoToMatches?: () => void;
}) {
  const isId = useLanguage().language === "id";
  const [queue, setQueue] = useState<ExchangeProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [matchedWith, setMatchedWith] = useState<ExchangeProfileRow | null>(null);
  const [reportTarget, setReportTarget] = useState<ExchangeProfileRow | null>(null);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    const { data: swipes, error: swipesError } = await supabase
      .from("exchange_swipes" as any)
      .select("target_id")
      .eq("swiper_id", myProfile.user_id);
    if (swipesError) {
      // Non-fatal: the queue below just won't filter out already-swiped
      // profiles this load. Still worth knowing about if it keeps happening.
      console.error("exchange_swipes select failed:", swipesError.message);
    }
    const swipedIds = ((swipes as unknown as { target_id: string }[]) ?? []).map((s) => s.target_id);

    let query = supabase
      .from("exchange_profiles" as any)
      .select("*")
      .eq("is_visible", true)
      .neq("user_id", myProfile.user_id)
      .order("created_at", { ascending: false })
      .limit(200);

    if (swipedIds.length > 0) {
      query = query.not("user_id", "in", `(${swipedIds.join(",")})`);
    }

    const { data, error } = await query;
    if (error) {
      toast({ title: tr("Couldn't load profiles", "تعذّر تحميل الملفات", "Gagal memuat profil"), description: error.message, variant: "destructive" });
      setQueue([]);
    } else {
      let rows = (data as unknown as ExchangeProfileRow[]) ?? [];
      // Mutual gender preference (Re's request, 4 Nov 2026): show people
      // whose preference includes me and who match what I'm looking for.
      // Done client-side rather than as a 2nd server-side .or() (Postgrest
      // only supports one `or` filter per query reliably) -- a profile that
      // hasn't set gender/looking_for_gender yet (older data) is never
      // hidden by this.
      rows = rows.filter((p) => {
        const theyWantMe =
          !p.looking_for_gender || p.looking_for_gender === "any" || !myProfile.gender || p.looking_for_gender === myProfile.gender;
        const iWantThem =
          !myProfile.looking_for_gender || myProfile.looking_for_gender === "any" || !p.gender || myProfile.looking_for_gender === p.gender;
        return theyWantMe && iWantThem;
      });
      // Shuffle so the same top rows don't always lead.
      for (let i = rows.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rows[i], rows[j]] = [rows[j], rows[i]];
      }
      // Exchange pairs first, then people learning the same language.
      const ranked = rankDeck(myProfile, rows).slice(0, 25);
      setQueue(ranked);
      exchangeStep(ranked.length ? "deck_view" : "deck_empty", { people: ranked.length });
    }
    setLoading(false);
  }, [myProfile, tr]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const current = queue[0];

  // Undo (9 Nov 2026, Re: "push all to 9") — scoped to "pass" only: a liked
  // profile may already have formed a match server-side (and surfaced the
  // celebration dialog) by the time the toast would fire, so reversing a
  // like would need to also unwind that match. An accidental pass has no
  // such side effect, so it's the safe case to offer a real undo for.
  const undoPass = async (passedProfile: ExchangeProfileRow) => {
    const { error } = await supabase
      .from("exchange_swipes" as any)
      .delete()
      .eq("swiper_id", myProfile.user_id)
      .eq("target_id", passedProfile.user_id)
      .eq("action", "pass");
    if (error) {
      toast({ title: tr("Couldn't undo", "تعذّر التراجع", "Gagal membatalkan"), description: error.message, variant: "destructive" });
      return;
    }
    setQueue((q) => [passedProfile, ...q]);
  };

  const act = async (action: "like" | "pass") => {
    if (!current || acting) return;
    setActing(true);
    const { error } = await supabase.from("exchange_swipes" as any).insert({
      swiper_id: myProfile.user_id,
      target_id: current.user_id,
      action,
    });
    if (error && !error.message.includes("duplicate key")) {
      toast({ title: tr("Something went wrong", "حدث خطأ", "Terjadi kesalahan"), description: error.message, variant: "destructive" });
      setActing(false);
      return;
    }

    exchangeStep("first_swipe", { action });

    if (action === "like") {
      const { data: matchRows, error: matchError } = await supabase
        .from("exchange_matches" as any)
        .select("*")
        .or(`user_a.eq.${current.user_id},user_b.eq.${current.user_id}`);
      if (matchError) {
        // Non-fatal: worst case the match celebration screen doesn't show
        // this time, but the match row itself (written elsewhere) is unaffected.
        console.error("exchange_matches select failed:", matchError.message);
      }
      const isMatch = ((matchRows as unknown as { user_a: string; user_b: string }[]) ?? []).some(
        (m) => m.user_a === myProfile.user_id || m.user_b === myProfile.user_id,
      );
      if (isMatch) {
        setMatchedWith(current);
        exchangeStep("match");
      }
    } else {
      const passedProfile = current;
      toast({
        description: tr(deT`Passed on ${passedProfile.display_name}`, `تخطّيت ${passedProfile.display_name}`, `Melewati ${passedProfile.display_name}`),
        action: (
          <ToastAction altText={tr("Undo", "تراجع", "Batalkan")} onClick={() => undoPass(passedProfile)}>
            <Undo2 className="me-1 h-3.5 w-3.5" />
            {tr("Undo", "تراجع", "Batalkan")}
          </ToastAction>
        ),
      });
    }

    setQueue((q) => q.slice(1));
    setActing(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!current) {
    // The real ceiling on a matching feature is liquidity — enough people in
    // compatible language pairs for the deck to never run dry — and that's a
    // growth problem code alone can't fix. The one lever actually available
    // here is making it trivially easy for the person hitting this empty
    // state to go recruit the exact partner they're missing (9 Nov 2026,
    // Re: "push all to 9").
    const shareUrl = `${window.location.origin}${isAr ? "/ar/exchange" : "/exchange"}`;
    const shareText = tr("Join me on PolyglotMatch (by Klovers) to find a language exchange partner:", "انضم إليّ على PolyglotMatch (من كلوفرز) لإيجاد شريك لتبادل اللغة:", "Gabung denganku di PolyglotMatch (dari Klovers) untuk menemukan teman pertukaran bahasa:");
    return (
      <div className="space-y-4">
        <Card className="overflow-hidden border-dashed">
          <CardContent className="flex flex-col items-center gap-4 px-4 py-8 text-center">
            <div>
              <p className="text-base font-semibold">
                {tr("You're all caught up", "لقد اطّلعت على الجميع", "Kamu sudah melihat semuanya")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {tr("No new profiles right now: new learners join often, so check back soon. A sharper profile also gets you seen by more people.", "لا توجد ملفات جديدة الآن: ينضم متعلمون جدد باستمرار، فتفقّد الصفحة لاحقًا. ملف شخصي أكثر تفصيلًا يجعلك مرئيًا لعدد أكبر أيضًا.", "Tidak ada profil baru saat ini. Pelajar baru sering bergabung, jadi cek lagi nanti. Profil yang lebih lengkap juga membuatmu dilihat lebih banyak orang.")}
              </p>
            </div>
            <CastLine who="cluby" isAr={isAr} className="w-full max-w-md">
              {tr("That's everyone for today! While new learners join, a quick game keeps your words warm, and your partner will notice.", "هذا كل شيء اليوم! وحتى ينضم متعلمون جدد، لعبة سريعة تُبقي كلماتك حاضرة، وسيلاحظ شريكك الفرق.", "Itu semua untuk hari ini! Sambil menunggu pelajar baru bergabung, main game singkat menjaga kosakatamu tetap segar, dan temanmu akan menyadarinya.")}
            </CastLine>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button onClick={loadQueue}>
                {tr("Refresh", "تحديث", "Muat ulang")}
              </Button>
              {onGoToProfile && (
                <Button variant="outline" onClick={onGoToProfile}>
                  {tr("Polish my profile", "تحسين ملفي الشخصي", "Perbaiki profil saya")}
                </Button>
              )}
              <Button variant="outline" asChild>
                <Link to={isAr ? "/ar/games" : "/games"}>{tr("Play a quick game", "لعبة سريعة", "Main sebentar")}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-[#8B5CF6]/30 bg-gradient-to-br from-[#8B5CF6]/10 to-[#FF3EA5]/10">
          <CardContent className="flex flex-col items-center gap-3 py-7 text-center">
            <Share2 className="h-6 w-6 text-[#FF3EA5]" />
            <p className="text-sm font-semibold">
              {tr("The fastest way to get a match: bring the person you want to practice with.", "أسرع طريقة لتحصل على تطابق: أحضر الشخص الذي تريد ممارسة اللغة معه.", "Cara tercepat mendapat kecocokan: ajak orang yang ingin kamu ajak berlatih.")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                variant="outline"
                className="gap-1.5 rounded-full border-[#22D3EE]/40 text-[#22D3EE] hover:bg-[#22D3EE]/10"
                onClick={async () => {
                  exchangeStep("invite_shared", { via: "copy" });
                  try {
                    await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
                    toast({ title: tr("Link copied", "تم نسخ الرابط", "Tautan disalin") });
                  } catch {
                    toast({ title: shareUrl, description: tr("Copy this link", "انسخ هذا الرابط", "Salin tautan ini") });
                  }
                }}
              >
                <LinkIcon className="h-4 w-4" />
                {tr("Copy invite link", "نسخ رابط الدعوة", "Salin tautan undangan")}
              </Button>
              <Button className="gap-1.5 rounded-full bg-[#25D366] text-white hover:bg-[#25D366]/90" asChild>
                <a
                  onClick={() => exchangeStep("invite_shared", { via: "whatsapp" })}
                  href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  {tr("Share on WhatsApp", "مشاركة عبر واتساب", "Bagikan di WhatsApp")}
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <SwipeCard
        key={current.user_id}
        profile={current}
        nextProfiles={queue.slice(1, 3)}
        matchReasons={getMatchReasons(myProfile, current, tr, isAr, isId)}
        isAr={isAr}
        tr={tr}
        disabled={acting}
        onLike={() => act("like")}
        onPass={() => act("pass")}
        onReport={() => setReportTarget(current)}
      />
      <CastLine who="lina" isAr={isAr} compact className="mt-6">
        {tr("Look for a shared interest on the card, then ask about it in the language they're learning. That's how real conversations start.", "ابحث عن اهتمام مشترك في البطاقة، ثم اسأل عنه باللغة التي يتعلمها. هكذا تبدأ المحادثات الحقيقية.", "Cari minat yang sama di kartu, lalu tanyakan dalam bahasa yang sedang dia pelajari. Begitulah percakapan sungguhan dimulai.")}
      </CastLine>
      <CastLine who="adam" isAr={isAr} compact className="mt-4">
        {tr("Keep it safe: never send money, and meet in public first.", "حافظ على سلامتك: لا ترسل أموالًا أبدًا، والتقِ في مكان عام أولًا.", "Tetap aman: jangan pernah kirim uang, dan bertemu di tempat umum dulu.")}
      </CastLine>

      <Dialog open={!!matchedWith} onOpenChange={(open) => !open && setMatchedWith(null)}>
        <DialogContent dir={isAr ? "rtl" : "ltr"} className="dark pm-night text-foreground overflow-hidden text-center">
          <div className="pm-animate-pop">
            <div className="relative mx-auto mb-2 flex h-24 w-32 items-center justify-center">
              <div className="absolute left-0 h-20 w-20 overflow-hidden rounded-full border-2 border-[#FF3EA5] bg-[#171329] shadow-[0_0_24px_rgba(255,62,165,0.5)]">
                <ExchangeAvatar avatarUrl={myProfile.avatar_url} name={tr("You", "أنت", "Kamu")} className="flex h-full w-full items-center justify-center" />
              </div>
              <div className="absolute right-0 h-20 w-20 overflow-hidden rounded-full border-2 border-[#8B5CF6] bg-[#171329] shadow-[0_0_24px_rgba(139,92,246,0.5)]">
                <ExchangeAvatar avatarUrl={matchedWith?.avatar_url ?? null} name={matchedWith?.display_name ?? ""} className="flex h-full w-full items-center justify-center" />
              </div>
              <div className="pm-animate-heartbeat relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FF3EA5] to-[#8B5CF6] shadow-[0_0_0_4px_#171329]">
                <Heart className="h-4 w-4 fill-white text-white" />
              </div>
            </div>
          </div>
          <DialogHeader>
            <DialogTitle className="pm-animate-pop text-2xl">{tr("It's a match! 🎉", "لقد تطابقتما! 🎉", "Ini kecocokan! 🎉")}</DialogTitle>
            <DialogDescription>
              {tr(deT`You and ${matchedWith?.display_name} both liked each other. Find them in Matches.`, `أنت و${matchedWith?.display_name} أعجب كل منكما بالآخر. ستجد المحادثة في التطابقات.`, `Kamu dan ${matchedWith?.display_name} sama-sama menyukai satu sama lain. Temukan mereka di Kecocokan.`)}
            </DialogDescription>
          </DialogHeader>
          <CastLine who="cluby" isAr={isAr} compact>
            {tr("Yay! Say hi in the language they're learning, then ask one easy question. Short and kind wins.", "رائع! قل مرحبًا باللغة التي يتعلمها، ثم اسأل سؤالًا واحدًا سهلًا. الرسالة القصيرة اللطيفة تنجح دائمًا.", "Asyik! Sapa dengan bahasa yang sedang dia pelajari, lalu tanyakan satu pertanyaan mudah. Pesan singkat dan ramah selalu menang.")}
          </CastLine>
          <DialogFooter className="sm:justify-center">
            <Button
              className="pm-fuse-btn rounded-full font-extrabold hover:opacity-90"
              onClick={() => { setMatchedWith(null); onGoToMatches?.(); }}
            >
              {tr("Say hello now", "ابدأ المحادثة الآن", "Sapa sekarang")}
            </Button>
            <Button variant="outline" className="rounded-full" onClick={() => setMatchedWith(null)}>
              {tr("Keep swiping", "تابع التصفّح", "Lanjut geser")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ReportDialog
        target={reportTarget}
        isAr={isAr}
        tr={tr}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}

function SwipeCard({
  profile,
  nextProfiles,
  matchReasons,
  isAr,
  tr,
  disabled,
  onLike,
  onPass,
  onReport,
}: {
  profile: ExchangeProfileRow;
  nextProfiles?: ExchangeProfileRow[];
  matchReasons?: string[];
  isAr: boolean;
  tr: (en: string, ar: string, id?: string) => string;
  disabled: boolean;
  onLike: () => void;
  onPass: () => void;
  onReport: () => void;
}) {
  const isId = useLanguage().language === "id";
  const cardRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ startX: number; dragging: boolean } | null>(null);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  // Exit animation (9 Nov 2026, Re: "make it attractive and interactive") —
  // the card now flies off screen on like/pass, whether triggered by drag
  // release or by tapping a button, instead of just vanishing. The real
  // onLike/onPass (which writes the swipe row) fires after the animation so
  // the deck below only advances once the card has actually left.
  const [exiting, setExiting] = useState<"like" | "pass" | null>(null);
  const exitTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (exitTimer.current) clearTimeout(exitTimer.current);
  }, []);

  const triggerExit = (direction: "like" | "pass") => {
    if (disabled || exiting) return;
    setExiting(direction);
    exitTimer.current = setTimeout(() => {
      if (direction === "like") onLike();
      else onPass();
    }, 260);
  };

  const resetDrag = () => {
    setDragX(0);
    setDragging(false);
    dragState.current = null;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (disabled || exiting) return;
    dragState.current = { startX: e.clientX, dragging: true };
    setDragging(true);
    cardRef.current?.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragState.current?.dragging) return;
    setDragX(e.clientX - dragState.current.startX);
  };

  const onPointerUp = () => {
    if (!dragState.current?.dragging) return;
    const threshold = 110;
    if (dragX > threshold) triggerExit("like");
    else if (dragX < -threshold) triggerExit("pass");
    else resetDrag();
  };

  // While actively dragging the card tracks the pointer 1:1 with no easing;
  // once released (either springing back or flying off), a transition takes
  // over so both motions feel physical instead of snapping.
  const exitX = exiting === "like" ? 560 : exiting === "pass" ? -560 : 0;
  const effectiveX = exiting ? exitX : dragX;
  const rotation = Math.max(-14, Math.min(14, effectiveX / 11));
  const likeOpacity = Math.min(1, Math.max(0, effectiveX / 100));
  const passOpacity = Math.min(1, Math.max(0, -effectiveX / 100));

  return (
    <div>
      <div className="relative" style={{ perspective: 800 }}>
        {/* Stacked next-up cards, peeking out from behind the current one so
            the deck reads as a deck rather than a single flat card. Reversed
            so the 2nd-next renders first (further back, lower z-index) and
            the very-next renders last (closer to the top card). */}
        {[...(nextProfiles ?? []).slice(0, 2)].reverse().map((p, reversedIndex) => {
          const distanceFromTop = (nextProfiles ?? []).slice(0, 2).length - reversedIndex; // 1 = next card, 2 = one further back
          return (
            <div
              key={p.user_id}
              aria-hidden
              className="pm-animate-pop pointer-events-none absolute inset-0 select-none"
              style={{
                transform: `translateY(${distanceFromTop * 10}px) scale(${1 - distanceFromTop * 0.04})`,
                opacity: 1 - distanceFromTop * 0.28,
                zIndex: -distanceFromTop,
                animationDelay: `${reversedIndex * 40}ms`,
              }}
            >
              <Card className="h-full overflow-hidden border-white/[0.06] shadow-[0_12px_40px_-16px_rgba(139,92,246,0.35)]">
                <div className="h-60 w-full bg-muted sm:h-80" />
              </Card>
            </div>
          );
        })}

        <div
          ref={cardRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={resetDrag}
          style={{
            transform: `translateX(${effectiveX}px) rotate(${rotation}deg)`,
            touchAction: "pan-y",
            transition: dragging ? "none" : "transform 0.32s cubic-bezier(0.2,0.8,0.2,1)",
            opacity: exiting ? 0.2 : 1,
          }}
          className="relative cursor-grab select-none active:cursor-grabbing"
        >
          <Card className="overflow-hidden border-white/[0.08] shadow-[0_0_0_1px_rgba(255,62,165,0.18),0_24px_60px_-20px_rgba(139,92,246,0.5)]">
            <div className="relative h-60 w-full bg-muted sm:h-80">
              <ExchangeAvatar fill avatarUrl={profile.avatar_url} name={profile.display_name} className="flex h-full w-full items-center justify-center" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 to-transparent" />
              <div
                className="absolute bottom-3 flex items-center gap-1 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-bold text-[#7CE4F5] backdrop-blur-sm"
                style={{ insetInlineStart: 12 }}
              >
                <ShieldCheck className="h-3 w-3" />
                {tr("Klovers member", "عضو في كلوفرز", "Anggota Klovers")}
              </div>
              <div
                className="absolute top-5 rounded-xl border-4 border-[#22D3EE] px-3 py-1 text-xl font-black text-[#22D3EE] rotate-[-12deg]"
                style={{ insetInlineStart: 16, opacity: likeOpacity }}
              >
                {tr("LIKE", "إعجاب", "SUKA")}
              </div>
              <div
                className="absolute top-5 rounded-xl border-4 border-[#FF3EA5] px-3 py-1 text-xl font-black text-[#FF3EA5] rotate-[12deg]"
                style={{ insetInlineEnd: 16, opacity: passOpacity }}
              >
                {tr("PASS", "تخطّي", "LEWATI")}
              </div>
            </div>
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-xl font-bold">
                  <bdi>{profile.display_name}</bdi>
                  {profile.age ? <span className="font-normal text-muted-foreground">{profile.age}</span> : null}
                  {profile.gender ? (
                    <span className="text-xs font-normal text-muted-foreground">
                      {genderLabel(profile.gender, isAr ? "ar" : isId ? "id" : "en")}
                    </span>
                  ) : null}
                </h2>
                <button
                  type="button"
                  onClick={onReport}
                  className="-me-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                  aria-label={tr("Report", "إبلاغ", "Laporkan")}
                >
                  <ShieldAlert className="h-5 w-5" />
                </button>
              </div>

              {matchReasons?.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {matchReasons.map((reason) => (
                    <span
                      key={reason}
                      className="rounded-full border border-[#FF3EA5]/30 bg-[#FF3EA5]/10 px-2.5 py-1 text-[12px] font-bold text-[#FF8FC8]"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              ) : null}

              {(profile.native_languages?.length || profile.learning_languages?.length) ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  {profile.native_languages?.length ? (
                    <>
                      {tr("Speaks", "يتحدث", "Berbicara")}{" "}
                      {profile.native_languages.map((c) => languageLabel(c, isAr ? "ar" : isId ? "id" : "en")).join(isAr ? "، " : ", ")}
                    </>
                  ) : null}
                  {profile.native_languages?.length && profile.learning_languages?.length ? " · " : ""}
                  {profile.learning_languages?.length ? (
                    <>
                      {tr("Learning", "يتعلم", "Belajar")}{" "}
                      {profile.learning_languages.map((c) => languageLabel(c, isAr ? "ar" : isId ? "id" : "en")).join(isAr ? "، " : ", ")}
                    </>
                  ) : null}
                </p>
              ) : null}

              {profile.bio ? <p className="mt-3 text-sm">{profile.bio}</p> : null}

              {profile.goals?.length ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {profile.goals.map((k) => (
                    <Badge key={k} className="bg-[#8B5CF6] text-white hover:bg-[#8B5CF6]">
                      {goalLabel(k, isAr ? "ar" : isId ? "id" : "en")}
                    </Badge>
                  ))}
                </div>
              ) : null}

              {profile.interests?.length ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.interests.map((k) => (
                    <Badge key={k} variant="outline" className="border-white/20 font-normal text-[#D9D4F0]">
                      {interestLabel(k, isAr ? "ar" : isId ? "id" : "en")}
                    </Badge>
                  ))}
                </div>
              ) : null}

              {profile.availability_slots?.length ? (
                <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 shrink-0" />
                  {profile.availability_slots
                    .map((s) => formatAvailabilitySlot(s, isAr ? "ar" : isId ? "id" : "en"))
                    .join(isAr ? "، " : isId ? ", " : ", ")}
                  {profile.timezone ? ` (${shortTimezoneLabel(profile.timezone)})` : ""}
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Always left to right: the like button sits on the side you swipe to. */}
      <div dir="ltr" className="mt-4 flex items-center justify-center gap-8">
        <Button
          size="icon"
          variant="outline"
          className="h-14 w-14 rounded-full border-2 border-[#FF3EA5]/50 bg-white/[0.03] text-[#FF3EA5] transition hover:-translate-y-0.5 hover:bg-[#FF3EA5]/10 active:scale-90"
          onClick={() => triggerExit("pass")}
          disabled={disabled || !!exiting}
          aria-label={tr("Pass", "تخطّي", "Lewati")}
        >
          <X className="!h-6 !w-6" />
        </Button>
        <Button
          size="icon"
          className="pm-fuse-btn h-16 w-16 rounded-full shadow-[0_8px_24px_-6px_rgba(255,62,165,0.6)] transition hover:-translate-y-0.5 hover:brightness-110 active:scale-90"
          onClick={() => triggerExit("like")}
          disabled={disabled || !!exiting}
          aria-label={tr("Like", "إعجاب", "Suka")}
        >
          <Heart className="!h-7 !w-7 fill-[#0C0A16]" />
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------- Matches ---------------------------------- */

interface MatchEntry {
  matchId: string;
  profile: ExchangeProfileRow;
}

function MatchesList({
  isAr,
  tr,
  userId,
  onGoToDiscover,
}: {
  isAr: boolean;
  tr: (en: string, ar: string, id?: string) => string;
  userId: string;
  onGoToDiscover?: () => void;
}) {
  const isId = useLanguage().language === "id";
  const [matches, setMatches] = useState<MatchEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportTarget, setReportTarget] = useState<ExchangeProfileRow | null>(null);
  const [chatMatch, setChatMatch] = useState<MatchEntry | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data: matchRows, error } = await supabase
      .from("exchange_matches" as any)
      .select("*")
      .or(`user_a.eq.${userId},user_b.eq.${userId}`)
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: tr("Couldn't load matches", "تعذّر تحميل التطابقات", "Gagal memuat kecocokan"), description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    const rows = (matchRows as unknown as { id: string; user_a: string; user_b: string }[]) ?? [];
    const otherIdByMatch = new Map(rows.map((m) => [m.id, m.user_a === userId ? m.user_b : m.user_a]));
    const otherIds = [...otherIdByMatch.values()];

    if (otherIds.length === 0) {
      setMatches([]);
      setLoading(false);
      return;
    }

    const { data: profilesData, error: profilesError } = await supabase
      .from("exchange_profiles" as any)
      .select("*")
      .in("user_id", otherIds);
    if (profilesError) {
      // This is exactly the "empty list reads as no data yet" trap: a real
      // query failure here would otherwise render as "No matches yet".
      toast({ title: tr("Couldn't load matches", "تعذّر تحميل التطابقات", "Gagal memuat kecocokan"), description: profilesError.message, variant: "destructive" });
    }
    const profiles = (profilesData as unknown as ExchangeProfileRow[]) ?? [];
    const byUserId = new Map(profiles.map((p) => [p.user_id, p]));
    const entries: MatchEntry[] = [...otherIdByMatch.entries()]
      .map(([matchId, otherId]) => {
        const profile = byUserId.get(otherId);
        return profile ? { matchId, profile } : null;
      })
      .filter((e): e is MatchEntry => e !== null);
    setMatches(entries);
    setLoading(false);
  }, [userId, tr]);

  useEffect(() => {
    load();
  }, [load]);

  // Mark match notifications as read the moment this tab is opened.
  useEffect(() => {
    supabase
      .from("exchange_notifications" as any)
      .update({ is_read: true })
      .eq("user_id", userId)
      .eq("is_read", false)
      .then(({ error }) => {
        if (error) console.error("exchange_notifications mark-read failed:", error.message);
      });
  }, [userId]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <Card className="overflow-hidden border-dashed">
        <CardContent className="flex flex-col items-center gap-4 px-4 py-8 text-center">
          <div>
            <p className="text-base font-semibold">
              {tr("No matches yet", "لا توجد تطابقات بعد", "Belum ada kecocokan")}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {tr("Like a few profiles in Discover: when someone likes you back, you'll both show up here.", "اضغط إعجاب على بعض الملفات في اكتشاف: عندما يُعجب بك أحدهم أيضًا، ستظهران هنا معًا.", "Sukai beberapa profil di Jelajahi. Saat seseorang menyukaimu balik, kalian berdua akan muncul di sini.")}
            </p>
          </div>
          <CastLine who="lina" isAr={isAr} className="w-full max-w-md">
            {tr("Shared interests make the best partners. Like a few people who love what you love, and someone will like you back.", "الاهتمامات المشتركة تصنع أفضل الشركاء. أعجب ببعض من يحبون ما تحب، وسيعجب بك أحدهم أيضًا.", "Minat yang sama membuat pasangan terbaik. Sukai beberapa orang yang menyukai apa yang kamu suka, dan seseorang akan menyukaimu balik.")}
          </CastLine>
          {onGoToDiscover && (
            <Button onClick={onGoToDiscover}>
              {tr("Go to Discover", "الذهاب إلى اكتشاف", "Pergi ke Jelajahi")}
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {matches.map(({ matchId, profile: m }) => (
        <Card key={matchId}>
          <CardContent className="flex items-start gap-4 p-4">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full">
              <ExchangeAvatar avatarUrl={m.avatar_url} name={m.display_name} className="flex h-full w-full items-center justify-center" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-baseline gap-2 text-lg font-bold">
                  <bdi>{m.display_name}</bdi>
                  {m.age ? <span className="text-base font-normal text-muted-foreground">{m.age}</span> : null}
                </h3>
                <button
                  type="button"
                  onClick={() => setReportTarget(m)}
                  className="-me-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:text-destructive"
                  aria-label={tr("Report", "إبلاغ", "Laporkan")}
                >
                  <ShieldAlert className="h-4 w-4" />
                </button>
              </div>
              {m.bio ? <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{m.bio}</p> : null}

              {m.gender ? (
                <p className="mt-1 text-xs text-muted-foreground">
                  {genderLabel(m.gender, isAr ? "ar" : isId ? "id" : "en")}
                  {" · "}
                  {tr("Looking for", "يبحث عن", "Mencari")}: {lookingForGenderLabel(m.looking_for_gender || "any", isAr ? "ar" : isId ? "id" : "en")}
                </p>
              ) : null}

              {m.goals?.length ? (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {m.goals.map((k) => (
                    <Badge key={k} className="bg-[#8B5CF6] text-white hover:bg-[#8B5CF6] text-xs">
                      {goalLabel(k, isAr ? "ar" : isId ? "id" : "en")}
                    </Badge>
                  ))}
                </div>
              ) : null}

              {m.availability_slots?.length ? (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  {m.availability_slots
                    .map((s) => formatAvailabilitySlot(s, isAr ? "ar" : isId ? "id" : "en"))
                    .join(isAr ? "، " : isId ? ", " : ", ")}
                  {m.timezone ? ` (${shortTimezoneLabel(m.timezone)})` : ""}
                </p>
              ) : null}

              <Button className="pm-fuse-btn mt-3 h-11 w-full rounded-full font-extrabold hover:opacity-90 sm:w-auto sm:px-8" onClick={() => setChatMatch({ matchId, profile: m })}>
                <MessageCircle className="me-1.5 h-4 w-4" />
                {tr("Chat", "محادثة", "Obrolan")}
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}

      <ReportDialog target={reportTarget} isAr={isAr} tr={tr} onClose={() => setReportTarget(null)} />
      {chatMatch && (
        <ChatDialog
          matchId={chatMatch.matchId}
          partner={chatMatch.profile}
          userId={userId}
          isAr={isAr}
          tr={tr}
          onClose={() => setChatMatch(null)}
        />
      )}
    </div>
  );
}

/* ---------------------------------- Chat ---------------------------------- */

interface ExchangeMessageRow {
  id: string;
  match_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

/**
 * In-app chat for a confirmed match (Re's request, 4 Nov 2026): talk through
 * the Klovers account itself instead of exchanging WhatsApp/email. Backed by
 * exchange_messages (RLS: only the two matched users can read/write a given
 * match's rows) and Supabase Realtime for live delivery — see
 * supabase/migrations/20261104040000_exchange_chat.sql.
 */
function ChatDialog({
  matchId,
  partner,
  userId,
  isAr,
  tr,
  onClose,
}: {
  matchId: string;
  partner: ExchangeProfileRow;
  userId: string;
  isAr: boolean;
  tr: (en: string, ar: string, id?: string) => string;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ExchangeMessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Put in the text box, not sent: the learner can change it first.
  const icebreakers = [
    tr(deT`Hi ${partner.display_name}! Why did you start learning a language?`, `أهلًا ${partner.display_name}! ما سبب اهتمامك بتعلّم اللغات؟`, `Hai ${partner.display_name}! Kenapa kamu mulai belajar bahasa?`),
    tr("Which word did you learn this week?", "ما الكلمة الجديدة التي تعلّمتها هذا الأسبوع؟", "Kata apa yang kamu pelajari minggu ini?"),
    tr("Shall we practice for 10 minutes this week?", "هل نتدرّب معًا 10 دقائق هذا الأسبوع؟", "Mau berlatih 10 menit minggu ini?"),
  ];

  useEffect(() => {
    exchangeStep("chat_open");
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    supabase
      .from("exchange_messages" as any)
      .select("*")
      .eq("match_id", matchId)
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          toast({ title: tr("Couldn't load chat", "تعذّر تحميل المحادثة", "Gagal memuat obrolan"), description: error.message, variant: "destructive" });
        }
        setMessages((data as unknown as ExchangeMessageRow[]) ?? []);
        setLoading(false);
      });

    const channel = supabase
      .channel(`exchange_messages:${matchId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "exchange_messages", filter: `match_id=eq.${matchId}` },
        (payload) => {
          const row = payload.new as unknown as ExchangeMessageRow;
          setMessages((prev) => (prev.some((m) => m.id === row.id) ? prev : [...prev, row]));
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [matchId, tr]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages.length]);

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    const { error } = await supabase.from("exchange_messages" as any).insert({
      match_id: matchId,
      sender_id: userId,
      body,
    });
    setSending(false);
    if (error) {
      toast({ title: tr("Message not sent", "لم تُرسَل الرسالة", "Pesan tidak terkirim"), description: error.message, variant: "destructive" });
      return;
    }
    setDraft("");
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir={isAr ? "rtl" : "ltr"} className="dark pm-night text-foreground flex h-[100dvh] max-h-[100dvh] flex-col gap-3 p-4 sm:h-[min(640px,85vh)] sm:max-w-md">
        <DialogHeader className="px-6 text-start sm:text-start">
          <DialogTitle className="flex items-center gap-2">
            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full">
              <ExchangeAvatar avatarUrl={partner.avatar_url} name={partner.display_name} className="flex h-full w-full items-center justify-center" />
            </div>
            {partner.display_name}
          </DialogTitle>
          <DialogDescription>
            {tr("Keep it here on Klovers: meet in public first, and never send money or passwords.", "ليبقَ التواصل هنا داخل كلوفرز: التقيا في مكان عام أولًا، ولا ترسلا أبدًا أموالًا أو كلمات مرور.", "Tetap di sini di Klovers. Bertemu di tempat umum dulu, dan jangan pernah kirim uang atau kata sandi.")}
          </DialogDescription>
        </DialogHeader>

        <div ref={scrollRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto rounded-2xl border p-3">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : messages.length === 0 ? (
            <div className="space-y-3 py-6 text-center">
              <p className="text-sm text-muted-foreground">
                {tr("Say hello 👋 Tap one to start:", "ابدأ بالسلام 👋 اختر جملة للبدء:", "Sapa dulu 👋 Ketuk satu untuk mulai:")}
              </p>
              <div className="flex flex-col items-center gap-2">
                {icebreakers.map((line) => (
                  <button
                    key={line}
                    type="button"
                    onClick={() => setDraft(line)}
                    className="min-h-11 rounded-2xl border border-[#FFE600]/40 px-4 py-2 text-sm hover:bg-[#FFE600]/10"
                  >
                    {line}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => {
              const mine = m.sender_id === userId;
              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    dir="auto"
                    className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-[15px] ${
                      mine ? "bg-[#FF3EA5] text-white" : "bg-muted text-foreground"
                    }`}
                  >
                    {m.body}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex gap-2">
          <Input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={tr("Type a message…", "اكتب رسالة…", "Ketik pesan…")}
            maxLength={2000}
            className="h-11"
            disabled={sending}
          />
          <Button onClick={send} disabled={sending || !draft.trim()} size="icon" className="h-11 w-11 shrink-0 rtl:-scale-x-100" aria-label={tr("Send", "إرسال", "Kirim")}>
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** user_metadata.learning_language (src/lib/learning.ts) to our language codes. */
const LEARNING_CODE: Record<string, string> = { korean: "ko", arabic: "ar", english: "en", hungarian: "hu" };

/** One tap instead of four pickers. Each is stored as ordinary availability slots. */
const QUICK_TIMES: { slots: [string, string]; en: string; ar: string; id: string }[] = [
  { slots: ["Monday:evening", "Wednesday:evening"], en: "Mon and Wed evening", ar: "الإثنين والأربعاء مساءً", id: "Senin dan Rabu sore" },
  { slots: ["Sunday:evening", "Tuesday:evening"], en: "Sun and Tue evening", ar: "الأحد والثلاثاء مساءً", id: "Minggu dan Selasa sore" },
  { slots: ["Friday:evening", "Saturday:evening"], en: "Fri and Sat evening", ar: "الجمعة والسبت مساءً", id: "Jumat dan Sabtu sore" },
  { slots: ["Saturday:morning", "Sunday:morning"], en: "Sat and Sun morning", ar: "السبت والأحد صباحًا", id: "Sabtu dan Minggu pagi" },
];

/* ---------------------------------- Profile editor ---------------------------------- */

function ProfileEditor({
  userId,
  accountMeta,
  initial,
  isAr,
  tr,
  onSaved,
}: {
  userId: string;
  accountMeta?: Record<string, unknown>;
  initial: ExchangeProfileRow | null;
  isAr: boolean;
  tr: (en: string, ar: string, id?: string) => string;
  onSaved: (row: ExchangeProfileRow) => void;
}) {
  const isId = useLanguage().language === "id";
  // A new profile starts with what the account already tells us. Everything
  // stays editable; age and gender are never guessed.
  const [draft, setDraft] = useState<ExchangeProfileRow>(() => {
    if (initial) return initial;
    const meta = accountMeta ?? {};
    const fullName = String(meta.name ?? meta.full_name ?? "").trim();
    return {
      ...emptyDraft(),
      user_id: userId,
      timezone: getUserTimezone(),
      avatar_url: `${AVATAR_ICON_PREFIX}${(EXCHANGE_AVATAR_STYLES.find((a) => a.key.startsWith("cluby")) ?? EXCHANGE_AVATAR_STYLES[0]).key}`,
      // First name only: strangers see it.
      display_name: fullName.split(/\s+/)[0].slice(0, 40),
      native_languages: isAr ? ["ar"] : [],
      learning_languages: [LEARNING_CODE[String(meta.learning_language)] ?? "ko"],
    };
  });
  const [saving, setSaving] = useState(false);
  const isNew = !initial;
  // A newcomer sees one short step at a time; editing shows everything.
  const [step, setStep] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const shows = (n: number) => !isNew || step === n;
  const goTo = (n: number) => {
    setStep(n);
    topRef.current?.scrollIntoView({ block: "start" });
  };
  // Her current picture first, so it is never hidden at the far end of the row.
  const [avatarOrder] = useState(() => {
    const isMine = (key: string) => draft.avatar_url === `${AVATAR_ICON_PREFIX}${key}`;
    return [...EXCHANGE_AVATAR_STYLES].sort((a, b) => Number(isMine(b.key)) - Number(isMine(a.key)));
  });

  useEffect(() => {
    if (isNew) exchangeStep("profile_form");
  }, [isNew]);

  useEffect(() => {
    if (initial) setDraft(initial);
  }, [initial]);

  // "Monday:evening" -> { day: "Monday", bucket: "evening" }. Missing slot = both blank.
  const slotAt = (index: number): { day: string; bucket: string } => {
    const [day = "", bucket = ""] = (draft.availability_slots[index] ?? "").split(":");
    return { day, bucket };
  };

  const setSlotPart = (index: number, part: "day" | "bucket", value: string) => {
    setDraft((d) => {
      const slots = [...d.availability_slots];
      while (slots.length <= index) slots.push("");
      const [curDay = "", curBucket = ""] = slots[index].split(":");
      const next = part === "day" ? `${value}:${curBucket}` : `${curDay}:${value}`;
      slots[index] = next === ":" ? "" : next;
      return { ...d, availability_slots: slots };
    });
  };

  const toggleFromList = (field: "native_languages" | "learning_languages" | "interests" | "goals", value: string, max?: number) => {
    setDraft((d) => {
      const list = d[field];
      const has = list.includes(value);
      if (has) return { ...d, [field]: list.filter((v) => v !== value) };
      if (max && list.length >= max) return d;
      return { ...d, [field]: [...list, value] };
    });
  };

  const validSlots = draft.availability_slots.filter((s) => {
    const [day, bucket] = s.split(":");
    return day && bucket;
  });

  // One list drives the meter, the "still needed" line and the save check.
  const requiredFields: { id: string; step: number; done: boolean; label: string }[] = [
    { id: "ex-avatar", step: 0, done: !!draft.avatar_url, label: tr("avatar", "الصورة الرمزية", "avatar") },
    { id: "ex-gender", step: 0, done: !!draft.gender, label: tr("gender", "الجنس", "jenis kelamin") },
    { id: "ex-name", step: 0, done: draft.display_name.trim().length >= 2, label: tr("name", "الاسم", "nama") },
    { id: "ex-age", step: 0, done: draft.age != null && draft.age >= EXCHANGE_MIN_AGE && draft.age <= EXCHANGE_MAX_AGE, label: tr(deT`age (${EXCHANGE_MIN_AGE}+)`, `العمر (${EXCHANGE_MIN_AGE}+)`, `usia (${EXCHANGE_MIN_AGE}+)`) },
    { id: "ex-speak", step: 1, done: draft.native_languages.length > 0, label: tr("languages you speak", "اللغات المُتحدَّثة", "bahasa yang kamu kuasai") },
    { id: "ex-learn", step: 1, done: draft.learning_languages.length > 0, label: tr("languages you're learning", "اللغات قيد التعلّم", "bahasa yang kamu pelajari") },
    { id: "ex-goals", step: 2, done: draft.goals.length > 0, label: tr("what you're looking for", "ما تبحث عنه", "yang kamu cari") },
    { id: "ex-times", step: 2, done: validSlots.length >= EXCHANGE_AVAILABILITY_MIN, label: tr("free times", "أوقات الفراغ", "waktu luang") },
  ];
  const missing = requiredFields.filter((f) => !f.done);
  const missingHere = isNew ? missing.filter((f) => f.step === step) : missing;
  const stepTitles = [
    tr("About you", "نبذة عنك", "Tentang kamu"),
    tr("Your languages", "لغاتك", "Bahasamu"),
    tr("Your practice", "طريقة التدرّب", "Cara berlatih"),
  ];

  const askFor = (fields: typeof missing) => {
    exchangeStep("profile_blocked", { missing: fields.map((f) => f.id) });
    document.getElementById(fields[0].id)?.scrollIntoView({ behavior: "smooth", block: "center" });
    toast({
      title: tr("Almost there", "بقيت خطوة بسيطة", "Hampir selesai"),
      description: `${tr("Still needed", "المطلوب", "Masih perlu")}: ${fields.map((f) => f.label).join(isAr ? "، " : ", ")}`,
    });
  };

  const handleSave = async () => {
    if (missingHere.length) return askFor(missingHere);
    if (isNew && step < 2) return goTo(step + 1);
    setSaving(true);
    const payload = {
      user_id: userId,
      display_name: draft.display_name.trim(),
      avatar_url: draft.avatar_url,
      bio: draft.bio?.trim() || null,
      age: draft.age,
      gender: draft.gender,
      looking_for_gender: draft.looking_for_gender || "any",
      native_languages: draft.native_languages,
      learning_languages: draft.learning_languages,
      interests: draft.interests,
      goals: draft.goals,
      availability_slots: validSlots,
      timezone: draft.timezone ?? getUserTimezone(),
      contact_type: draft.contact_type,
      contact_value: draft.contact_value?.trim() || null,
      is_visible: draft.is_visible,
    };
    const { data, error } = await supabase
      .from("exchange_profiles" as any)
      .upsert(payload, { onConflict: "user_id" })
      .select("*")
      .single();
    setSaving(false);
    if (error) {
      toast({ title: tr("Couldn't save", "تعذّر الحفظ", "Gagal menyimpan"), description: error.message, variant: "destructive" });
      return;
    }
    onSaved(data as unknown as ExchangeProfileRow);
  };

  return (
    <div ref={topRef} className="mx-auto max-w-xl scroll-mt-4 space-y-6">
      {isNew && (
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <h2 className="text-lg font-extrabold">{stepTitles[step]}</h2>
            <span className="text-muted-foreground">{tr(deT`Step ${step + 1} of 3`, `الخطوة ${step + 1} من 3`, `Langkah ${step + 1} dari 3`)}</span>
          </div>
          <div className="flex gap-1.5" aria-hidden="true">
            {stepTitles.map((t, n) => (
              <span key={t} className={`h-1.5 flex-1 rounded-full transition-colors ${n <= step ? "bg-[#FFE600]" : "bg-white/10"}`} />
            ))}
          </div>
        </div>
      )}

      <div hidden={!shows(0)} className="space-y-6">
      <div id="ex-avatar">
        <CastLine who="cluby" isAr={isAr} compact className="mb-3">
          {tr("Who will you be today? No real photos here, so it stays about learning.", "من ستكون اليوم؟ لا صور حقيقية هنا، ليبقى التركيز على التعلّم.", "Kamu mau jadi siapa hari ini? Tanpa foto asli, supaya tetap tentang belajar.")}
        </CastLine>
        <Label>{tr("Avatar", "الصورة الرمزية", "Avatar")} *</Label>
        <div className="-mx-4 mt-1 grid auto-cols-max grid-flow-col grid-rows-2 gap-3 overflow-x-auto px-4 py-2 sm:mx-0 sm:px-1">
          {avatarOrder.map((style) => {
            const value = `${AVATAR_ICON_PREFIX}${style.key}`;
            const selected = draft.avatar_url === value;
            return (
              <button
                key={style.key}
                type="button"
                onClick={() => setDraft((d) => ({ ...d, avatar_url: value }))}
                className={`flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 transition-all ${
                  selected
                    ? "border-[#FFE600] ring-2 ring-[#FFE600] ring-offset-2 ring-offset-background scale-105"
                    : "border-[#FFE600]/50 opacity-85 hover:border-[#FFE600] hover:opacity-100"
                }`}
                style={{ backgroundColor: style.bg }}
                aria-label={style.label ? (isAr ? style.label.ar : de(style.label.en)) : style.key}
                title={style.label ? (isAr ? style.label.ar : de(style.label.en)) : undefined}
                aria-pressed={selected}
              >
                <AvatarArt avatarKey={style.key} className="h-full w-full" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_6rem] gap-4">
        <div id="ex-name">
          <Label htmlFor="display_name">{tr("Display name", "الاسم الظاهر", "Nama tampilan")} *</Label>
          <Input
            className="mt-1 h-11"
            id="display_name"
            value={draft.display_name}
            onChange={(e) => setDraft((d) => ({ ...d, display_name: e.target.value }))}
            maxLength={40}
          />
        </div>
        <div id="ex-age">
          <Label htmlFor="age">{tr("Age", "العمر", "Usia")} *</Label>
          <Input
            className="mt-1 h-11"
            id="age"
            type="number"
            inputMode="numeric"
            min={EXCHANGE_MIN_AGE}
            max={EXCHANGE_MAX_AGE}
            value={draft.age ?? ""}
            onChange={(e) => setDraft((d) => ({ ...d, age: e.target.value ? Number(e.target.value) : null }))}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div id="ex-gender">
          <Label>{tr("Your gender", "جنسك", "Jenis kelaminmu")} *</Label>
          <div className="mt-1 flex gap-2">
            {EXCHANGE_GENDERS.map((g) => (
              <Button
                key={g.key}
                type="button"
                variant={draft.gender === g.key ? "default" : "outline"}
                className={`h-11 flex-1 rounded-full ${draft.gender === g.key ? "bg-[#FFE600] text-[#0C0A16] hover:bg-[#FFE600]" : ""}`}
                aria-pressed={draft.gender === g.key}
                onClick={() => setDraft((d) => ({ ...d, gender: g.key }))}
              >
                {isAr ? g.ar : isId ? g.id : de(g.en)}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <Label>{tr("Who do you want to practice with?", "مع من تفضّل ممارسة اللغة؟", "Dengan siapa kamu ingin berlatih?")}</Label>
          <Select
            dir={isAr ? "rtl" : "ltr"}
            value={draft.looking_for_gender || "any"}
            onValueChange={(v) => setDraft((d) => ({ ...d, looking_for_gender: v }))}
          >
            <SelectTrigger className="mt-1 h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="dark pm-night text-foreground">
              {EXCHANGE_LOOKING_FOR_GENDERS.map((g) => (
                <SelectItem key={g.key} value={g.key}>
                  {isAr ? g.ar : isId ? g.id : de(g.en)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="flex items-start gap-3 rounded-2xl border border-[#FF3EA5]/30 bg-[#FF3EA5]/5 p-3.5 text-[13px] leading-relaxed text-[#D9D4F0]">
        <img src="/assets/exchange/avatars/adam-classic.webp" alt="" aria-hidden="true" width={96} height={96} loading="lazy" className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-[#FF3EA5]/60" />
        <span><strong>{tr("Adam: keep it safe.", "آدم: حافظ على سلامتك.", "Adam: tetap aman.")}</strong>{" "}{tr(deT`You must be ${EXCHANGE_MIN_AGE} or older. Never send money or passwords, and report anyone who makes you uncomfortable.`, `يجب ألا يقل العمر عن ${EXCHANGE_MIN_AGE} عامًا. لا ترسل أموالًا أو كلمات مرور، وأبلغ عن أي شخص يزعجك.`, `Usiamu harus ${EXCHANGE_MIN_AGE} tahun ke atas. Jangan kirim uang atau kata sandi, dan laporkan siapa pun yang membuatmu tidak nyaman.`)}</span>
      </p>
      </div>

      <div hidden={!shows(1)} className="space-y-6">
      <div id="ex-speak">
        <Label>{tr("Languages you speak", "اللغات المُتحدَّثة", "Bahasa yang kamu kuasai")} *</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXCHANGE_LANGUAGES.map((l) => (
            <ToggleChip key={l.code} on={draft.native_languages.includes(l.code)} onToggle={() => toggleFromList("native_languages", l.code)}>
              {isAr ? l.ar : isId ? l.id : de(l.en)}
            </ToggleChip>
          ))}
        </div>
      </div>

      <div id="ex-learn">
        <Label>{tr("Languages you're learning", "اللغات قيد التعلّم", "Bahasa yang sedang kamu pelajari")} *</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXCHANGE_LANGUAGES.map((l) => (
            <ToggleChip key={l.code} on={draft.learning_languages.includes(l.code)} onToggle={() => toggleFromList("learning_languages", l.code)}>
              {isAr ? l.ar : isId ? l.id : de(l.en)}
            </ToggleChip>
          ))}
        </div>
      </div>

      </div>

      <div hidden={!shows(2)} className="space-y-6">
      <div id="ex-goals">
        <Label>{tr("What are you looking for?", "ما الذي تبحث عنه؟", "Apa yang kamu cari?")} *</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          {tr(deT`Pick up to ${EXCHANGE_MAX_GOALS}: a study partner, a culture friend, TOPIK prep, or whatever fits.`, `اختر حتى ${EXCHANGE_MAX_GOALS}: شريك دراسة، صديق ثقافي، تحضير TOPIK، أو ما يناسبك.`, `Pilih hingga ${EXCHANGE_MAX_GOALS}: teman belajar, teman budaya, persiapan TOPIK, atau yang lainnya.`)}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXCHANGE_GOALS.map((g) => (
            <ToggleChip key={g.key} on={draft.goals.includes(g.key)} onToggle={() => toggleFromList("goals", g.key, EXCHANGE_MAX_GOALS)}>
              {isAr ? g.ar : isId ? g.id : de(g.en)}
            </ToggleChip>
          ))}
        </div>
      </div>

      <div id="ex-times">
        <Label>{tr("When are you free?", "متى تكون متفرغًا؟", "Kapan kamu luang?")} *</Label>
        <p className="mt-1 text-xs text-muted-foreground">
          {tr("One tap is enough. Your match sees this.", "ضغطة واحدة تكفي، ويظهر هذا للشريك بعد التطابق.", "Satu ketukan cukup. Pasanganmu akan melihat ini.")}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {QUICK_TIMES.map((q) => {
            const on = q.slots.every((x) => draft.availability_slots.includes(x));
            return (
              <ToggleChip key={q.slots[0]} on={on} onToggle={() =>
                  setDraft((d) => {
                    const kept = d.availability_slots.filter((x) => x && !q.slots.includes(x));
                    return { ...d, availability_slots: on ? kept : [...kept, ...q.slots].slice(-EXCHANGE_AVAILABILITY_MAX) };
                  })
                }>
                {isAr ? q.ar : isId ? q.id : de(q.en)}
              </ToggleChip>
            );
          })}
        </div>
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-semibold text-[#FFE600]">
            {tr("Choose exact times", "اختيار أوقات أخرى", "Pilih waktu lain")}
          </summary>
        <div className="mt-2 space-y-2">
          {Array.from({ length: EXCHANGE_AVAILABILITY_MAX }).map((_, idx) => {
            const { day, bucket } = slotAt(idx);
            return (
              <div key={idx} className="grid grid-cols-2 gap-2">
                <Select dir={isAr ? "rtl" : "ltr"} value={day} onValueChange={(v) => setSlotPart(idx, "day", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder={tr(deT`Day ${idx + 1}`, `اليوم ${idx + 1}`, `Hari ${idx + 1}`)} />
                  </SelectTrigger>
                  <SelectContent className="dark pm-night text-foreground">
                    {EXCHANGE_DAYS.map((d) => (
                      <SelectItem key={d.en} value={d.en}>
                        {isAr ? d.ar : isId ? d.id : de(d.en)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select dir={isAr ? "rtl" : "ltr"} value={bucket} onValueChange={(v) => setSlotPart(idx, "bucket", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder={tr("Time of day", "وقت اليوم", "Waktu dalam hari")} />
                  </SelectTrigger>
                  <SelectContent className="dark pm-night text-foreground">
                    {EXCHANGE_TIME_BUCKETS.map((b) => (
                      <SelectItem key={b.key} value={b.key}>
                        {isAr ? b.ar : isId ? b.id : de(b.en)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            );
          })}
        </div>
        </details>
        <p className="mt-1.5 text-xs text-muted-foreground">
          {tr("Shown in your own timezone", "يُعرض بتوقيتك المحلي", "Ditampilkan sesuai zona waktumu")}
          {draft.timezone ? ` (${shortTimezoneLabel(draft.timezone)})` : ""}.
        </p>
      </div>

      <div>
        <Label>{tr("Interests (optional, up to 8)", "الاهتمامات (اختياري، حتى 8)", "Minat (opsional, hingga 8)")}</Label>
        <div className="mt-2 flex flex-wrap gap-2">
          {EXCHANGE_INTERESTS.map((i) => (
            <ToggleChip key={i.key} on={draft.interests.includes(i.key)} onToggle={() => toggleFromList("interests", i.key, 8)}>
              {isAr ? i.ar : isId ? i.id : de(i.en)}
            </ToggleChip>
          ))}
        </div>
      </div>

      <div>
        <Label htmlFor="bio">{tr("About you (optional)", "نبذة عنك (اختياري)", "Tentang kamu (opsional)")}</Label>
        <Textarea
          id="bio"
          value={draft.bio ?? ""}
          onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))}
          maxLength={300}
          rows={3}
          placeholder={tr("What are you hoping to practice, and how?", "ما الذي تودّ ممارسته، وكيف؟", "Apa yang ingin kamu latih, dan bagaimana caranya?")}
        />
      </div>

      </div>

      {!isNew && (
      <div className="flex items-center justify-between gap-4 rounded-2xl border p-4">
        <div>
          <p className="font-medium">{tr("Visible to others", "ظاهر للآخرين", "Terlihat oleh orang lain")}</p>
          <p className="text-sm text-muted-foreground">
            {tr("Turn off to pause being shown in Discover.", "أوقفه لتجميد ظهورك في صفحة الاكتشاف.", "Matikan untuk berhenti sementara ditampilkan di Jelajahi.")}
          </p>
        </div>
        <Switch
          dir="ltr"
          aria-label={tr("Visible to others", "ظاهر للآخرين", "Terlihat oleh orang lain")}
          checked={draft.is_visible}
          onCheckedChange={(v) => setDraft((d) => ({ ...d, is_visible: v }))}
        />
      </div>

      )}

      <div>
        {missingHere.length > 0 && (
          <p className="mb-3 text-center text-sm text-muted-foreground" aria-live="polite">
            {tr("Still needed", "المطلوب", "Masih perlu")}: {missingHere.map((f) => f.label).join(isAr ? "، " : ", ")}
          </p>
        )}
        <div className="flex gap-3">
          {isNew && step > 0 && (
            <Button type="button" variant="outline" className="h-12 rounded-full px-6" onClick={() => goTo(step - 1)}>
              {tr("Back", "رجوع", "Kembali")}
            </Button>
          )}
          <Button className="pm-fuse-btn h-12 flex-1 rounded-full text-base font-extrabold hover:opacity-90" onClick={handleSave} disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : !isNew ? (
              tr("Save profile", "حفظ الملف", "Simpan profil")
            ) : step < 2 ? (
              tr("Next", "التالي", "Lanjut")
            ) : (
              tr("Save and see partners", "حفظ وعرض الشركاء", "Simpan dan lihat teman")
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- Report ---------------------------------- */

function ReportDialog({
  target,
  isAr,
  tr,
  onClose,
}: {
  target: ExchangeProfileRow | null;
  isAr: boolean;
  tr: (en: string, ar: string, id?: string) => string;
  onClose: () => void;
}) {
  const isId = useLanguage().language === "id";
  const { user } = useAuth();
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [blockToo, setBlockToo] = useState(true);

  useEffect(() => {
    if (target) { setReason(""); setDetails(""); setBlockToo(true); }
  }, [target]);

  const submit = async () => {
    if (!target || !user || !reason) return;
    setSubmitting(true);
    const { error } = await supabase.from("exchange_reports" as any).insert({
      reporter_id: user.id,
      reported_id: target.user_id,
      reason,
      details: details.trim() || null,
    });
    if (error) {
      toast({ title: tr("Couldn't send report", "تعذّر إرسال البلاغ", "Gagal mengirim laporan"), description: error.message, variant: "destructive" });
      setSubmitting(false);
      return;
    }
    let blockFailed = false;
    if (blockToo) {
      const { error: blockErr } = await supabase.from("exchange_blocks" as any).insert({ blocker_id: user.id, blocked_id: target.user_id });
      blockFailed = Boolean(blockErr);
    }
    setSubmitting(false);
    toast({ title: tr("Report sent", "تم إرسال البلاغ", "Laporan terkirim"), description: tr("Our team will review it.", "سيقوم فريقنا بمراجعته.", "Tim kami akan meninjaunya.") });
    if (blockFailed) {
      toast({ title: tr("Couldn't block this user", "تعذّر حظر هذا المستخدم", "Gagal memblokir pengguna ini"), description: tr("The report was sent, but blocking failed: try blocking them separately.", "تم إرسال البلاغ، لكن الحظر لم ينجح: جرّب حظره بشكل منفصل.", "Laporan terkirim, tapi pemblokiran gagal. Coba blokir secara terpisah."), variant: "destructive" });
    }
    onClose();
  };

  return (
    <Dialog open={!!target} onOpenChange={(open) => !open && onClose()}>
      <DialogContent dir={isAr ? "rtl" : "ltr"} className="dark pm-night text-foreground">
        <DialogHeader>
          <DialogTitle>{tr("Report", "الإبلاغ عن", "Laporkan")} {target?.display_name}</DialogTitle>
          <DialogDescription>
            {tr("Tell us what happened. This is reviewed by our team, not shared with the other person.", "أخبرينا بما حدث. سيراجعه فريقنا ولن يُشارك مع الشخص الآخر.", "Ceritakan apa yang terjadi. Ini akan ditinjau tim kami, tidak dibagikan ke orang lain.")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <Select dir={isAr ? "rtl" : "ltr"} value={reason} onValueChange={setReason}>
            <SelectTrigger>
              <SelectValue placeholder={tr("Reason", "السبب", "Alasan")} />
            </SelectTrigger>
            <SelectContent className="dark pm-night text-foreground">
              {REPORT_REASONS.map((r) => (
                <SelectItem key={r.key} value={r.key}>
                  {isAr ? r.ar : isId ? r.id : de(r.en)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={tr("Optional details", "تفاصيل اختيارية", "Detail opsional (tidak wajib)")}
            rows={3}
          />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={blockToo} onChange={(e) => setBlockToo(e.target.checked)} />
            {tr("Also block this person", "حظر هذا الشخص أيضًا", "Blokir orang ini juga")}
          </label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{tr("Cancel", "إلغاء", "Batal")}</Button>
          <Button variant="destructive" disabled={!reason || submitting} onClick={submit}>
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : tr("Submit report", "إرسال البلاغ", "Kirim laporan")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
