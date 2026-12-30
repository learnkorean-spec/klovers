import { de } from "@/i18n/deRuntime";
import { fetchSignupCountry } from "@/lib/signupCountry";
import { useEffect, useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { track } from "@/lib/tracking";
import { LEVEL_SELECT_OPTIONS } from "@/constants/levels";
import { rememberRedirect, safeRedirect, withRedirect } from "@/lib/authRedirect";
import { countryFromTimezone } from "@/lib/stripePrices";
import { trustCopy } from "@/lib/trustFigures";
import KloverIcon from "@/components/KloverIcon";
import { withTimeout, isServiceOutage } from "@/lib/withTimeout";
import { LEARNING_LANGUAGES } from "@/lib/learning";

/** Icons for the three benefit pills, in the order of the pill labels. */
const PILL_ICONS = ["growth-chart", "game-crown", "books-stack"] as const;

const SignUpPage = () => {
  useSEO({ title: document.documentElement.lang === "ar" ? "إنشاء حساب | كلوفرز" : document.documentElement.lang === "id" ? "Daftar | Klovers" : "Sign Up | Klovers", description: document.documentElement.lang === "ar" ? "إنشاء حساب مجاني في كلوفرز وبدء تعلّم الكورية بحصص مباشرة." : document.documentElement.lang === "id" ? "Buat akun Klovers gratismu dan mulai belajar bahasa Korea dengan kelas interaktif langsung hari ini." : "Create your free Klovers account and start learning Korean with live interactive classes today.", noindex: true });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [level, setLevel] = useState("");
  // Optional. 28 Nov 2026: of the 44 people who signed up in the previous 60
  // days and never booked a trial, 2 had a phone number on file, so Re could
  // write to 2 of them. Nobody is turned away for leaving it empty.
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  // Preselected only when the link itself says the language (a Buda recording, a Korean trial).
  const [learning, setLearning] = useState<string>(
    redirectTo?.startsWith("/hu") ? "hungarian" : redirectTo === "/trial-booking" ? "korean"
      // From a course's enrol page: "start learning Korean today" is wrong there.
      : redirectTo?.match(/^(?:\/ar)?\/enroll\/(english|arabic|hungarian)$/)?.[1] ?? "",
  );
  // Capture referrer ID from URL param or localStorage (set by free-trial page)
  const referrerId = searchParams.get("ref") ?? localStorage.getItem("referrer_id");
  // 27 Sep 2026: this ran on EVERY render, so each keystroke in the form
  // recorded another referral click. Now it runs once per page open.
  const refParam = searchParams.get("ref");
  useEffect(() => {
    if (!refParam) return;
    localStorage.setItem("referrer_id", refParam);
    // Track the referral link click (fire-and-forget, for +2% sharing bonus)
    supabase.functions.invoke("track-referral-click", {
      body: { referrerId: refParam },
    }).catch(() => {});
  }, [refParam]);
  const { t, language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const trust = trustCopy(language);

  // Remember where this signup was heading as soon as the page opens, not only
  // after a successful signup. A student who arrived from the trial email and
  // then clicks "Forgot password?" leaves without ever submitting this form -
  // without this she would come back to the dashboard instead of the booking
  // page she was sent here for.
  useEffect(() => {
    rememberRedirect(redirectTo);
  }, [redirectTo]);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({ title: t("auth.passwordTooShort") || "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    if (!learning) {
      toast({ title: isAr ? "اختر اللغة التي تريد أن تتعلمها" : isId ? "Pilih bahasa yang ingin kamu pelajari" : de("Choose the language you want to learn"), variant: "destructive" });
      return;
    }
    // An explicit ?redirect wins (she scanned a recording); otherwise /dashboard,
    // which asks how she wants to start and then opens the chosen language's home.
    const landing = safeRedirect(redirectTo) ?? "/dashboard";
    setLoading(true);

    // Treat "not_sure" as no level — we'll prompt again on the trial booking page.
    const persistedLevel = learning === "korean" && level && level !== "not_sure" ? level : "";

    // Country from the visitor's IP, capped at 2 s and never blocking: null on
    // any failure. A database trigger copies it onto the new profile.
    const signupCountry = await fetchSignupCountry();

    let signUpResult: Awaited<ReturnType<typeof supabase.auth.signUp>>;
    try {
      signUpResult = await withTimeout(supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          // Stored in user_metadata so it survives email-confirmation flows
          // where there's no immediate session to update profiles directly.
          ...(persistedLevel ? { level: persistedLevel } : {}),
          ...(phone.trim() ? { phone: phone.trim().slice(0, 30) } : {}),
          ...(signupCountry ? { signup_country: signupCountry } : {}),
          // Which language they are reading Klovers in, right now, on this page.
          // Until this line existed nothing ever wrote profiles.language and all
          // 107 rows sat on the 'ar' default, so every language-aware letter went
          // out in Arabic — including to students on the English track.
          // handle_new_user accepts 'ar' and 'en' only.
          // the database and emails know only en/ar/id; German and Chinese read English
          language: language === "de" || language === "zh" ? "en" : language,
          learning_language: learning,
        },
        emailRedirectTo: `${window.location.origin}${landing}`,
      },
      }), 20_000, "signup");
    } catch (err) {
      toast({
        title: t("auth.signUpFailed") || "Sign up failed",
        description: isServiceOutage(err) ? t("auth.serviceBusy") : t("auth.signUpFailed") || "Sign up failed",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }
    const { data, error } = signUpResult;

    if (error) {
      let description = t("auth.signUpFailed") || "Sign up failed";
      if (isServiceOutage(error)) {
        description = t("auth.serviceBusy");
      } else if (error.message?.includes("already registered")) {
        description = t("auth.accountExists") || "An account with this email already exists. Try logging in.";
      } else if ((error as { code?: string }).code === "weak_password" || /weak|pwned/i.test(error.message ?? "")) {
        // Leaked-password protection is on since 31 Dec 2026: say what to do, not just "failed".
        description = language === "ar"
          ? "كلمة المرور هذه معروفة وسهلة التخمين. يُرجى اختيار كلمة أخرى."
          : language === "id"
          ? "Kata sandi ini terlalu umum dan mudah ditebak. Silakan pilih yang lain."
          : de("This password is well known and easy to guess. Please choose a different one.");
      } else if (error.message?.includes("rate limit")) {
        description = t("auth.rateLimited") || "Too many attempts. Please try again later.";
      }
      toast({ title: t("auth.signUpFailed") || "Sign up failed", description, variant: "destructive" });
      setLoading(false);
      return;
    }

    // Save redirect for after login
    if (landing !== "/dashboard") {
      localStorage.setItem("enroll_redirect", landing);
    }

    // Persist Korean level to profile when we have a session (auto-confirm path).
    // For email-confirmation flows the level is preserved in user_metadata and
    // synced on first authenticated load.
    if (persistedLevel && data.session && data.user) {
      try {
        await withTimeout(
          supabase.from("profiles").update({ level: persistedLevel }).eq("user_id", data.user.id),
          8_000,
          "level write",
        );
      } catch {
        // Non-critical — the level is also in user_metadata and synced later.
      }
    }

    // Store where this student is, on the same auto-confirm path the level
    // write uses. The timezone is a fact the browser already knows, so it is
    // always written; the country only when the timezone names one, because a
    // stored country outranks the live timezone everywhere it is read.
    //
    // Fire-and-forget on purpose: profiles.country and profiles.timezone being
    // empty is what this fixes, but a failed write must not cost her the
    // signup, and nothing here is worth delaying the redirect for.
    if (data.session && data.user) {
      const userId = data.user.id;
      const tz = (() => {
        try {
          return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
        } catch {
          return "";
        }
      })();
      const derivedCountry = countryFromTimezone(tz);
      const patch: Record<string, string> = {};
      if (tz) patch.timezone = tz;
      if (derivedCountry) patch.country = derivedCountry;
      // Only a number that could be dialled: 8 to 15 digits, as on /enroll-now.
      const phoneDigits = phone.replace(/[^0-9]/g, "");
      if (phoneDigits.length >= 8 && phoneDigits.length <= 15) patch.phone = phone.trim().slice(0, 30);

      if (Object.keys(patch).length > 0) {
        void (async () => {
          try {
            const { error: locationError } = await supabase
              .from("profiles")
              .update(patch)
              .eq("user_id", userId);
            if (locationError) {
              console.error("signup: location write failed:", locationError.message);
            }
          } catch {
            // Non-critical — don't block signup on the location write
          }
        })();
      }
    }

    track.completeRegistration();

    // Record referral if this signup came via a referral link
    if (referrerId && data.user) {
      try {
        await withTimeout(
          supabase.functions.invoke("record-referral", {
            body: { referrerId, referredEmail: email.trim().toLowerCase() },
          }),
          8_000,
          "referral",
        );
        localStorage.removeItem("referrer_id");
      } catch {
        // Non-critical — don't block signup on referral failure
      }
    }

    toast({
      title: t("auth.accountCreated") || "Account created!",
      description: t("auth.welcomeMessage") || "Welcome to Klovers! You can now sign in.",
    });
    setLoading(false);

    // Auto-confirmed: redirect immediately
    if (data.session) {
      navigate(landing);
    } else {
      navigate(redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login");
    }
  };


  return (
    <div className="min-h-screen">
      <Header />
      <main id="main-content" className="pt-24 pb-16 px-4">
        <div className="mx-auto grid w-full max-w-5xl gap-6 lg:grid-cols-2 lg:items-center lg:gap-10">

        {/* Story art: the two friends finding the glowing clover egg - where
            every Klovers journey starts. A short strip on phones, a tall
            panel beside the form from lg up. */}
        <figure className="relative overflow-hidden rounded-3xl border border-border bg-charcoal shadow-sm">
          <img
            src="/assets/story/egg-teaser.webp"
            alt={isAr ? "صديقان يكتشفان بيضة البرسيم المضيئة في الليل" : isId ? "Dua teman menemukan telur semanggi yang bersinar di malam hari" : de("Two friends discovering a glowing clover egg at night")}
            width={1600}
            height={900}
            decoding="async"
            className="aspect-[16/9] w-full object-cover object-[center_40%] lg:aspect-auto lg:h-[30rem]"
          />
          <figcaption className="absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-charcoal/90 via-charcoal/50 to-transparent p-6 pt-20 text-start lg:block">
            <span className="block font-display text-2xl font-extrabold leading-tight text-ivory">
              {isAr ? "كل رحلة تبدأ باكتشاف صغير." : isId ? "Setiap perjalanan dimulai dari satu penemuan kecil." : de("Every journey starts with one small discovery.")}
            </span>
            <span className="mt-1 block text-sm text-ivory/80">
              {isAr ? "حساب مجاني واحد، ومن اليوم تبدأ الرحلة." : isId ? "Satu akun gratis, dan perjalananmu dimulai hari ini." : de("One free account, and yours starts today.")}
            </span>
          </figcaption>
        </figure>

        <div className="flex w-full flex-col items-center gap-4">

        {/* Social proof strip — figures from @/lib/trustFigures. 200+ is every
            student Reham has taught across 13 years, so it says "taught"; the
            rating is the sourced Google one (it used to read "4.9 rated"). */}
        <div className="flex items-center gap-3 flex-wrap justify-center text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5 font-medium text-foreground"><KloverIcon name="growth-chart" className="h-3.5 w-3.5 fill-klovers-yellow text-foreground" /> {trust.ratingShort}</span>
          <span className="text-border">·</span>
          <span className="flex items-center gap-1.5"><KloverIcon name="diploma-scroll" className="h-3.5 w-3.5" /> {trust.studentsShort}</span>
          <span className="text-border">·</span>
          <span className="font-semibold text-foreground">{isAr ? "مجاني" : isId ? "Gratis bergabung" : de("Free to join")}</span>
        </div>

        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            {redirectTo === "/trial-booking" && (
              <div className="bg-ivory border border-charcoal/15 dark:border-klovers-yellow/30 dark:bg-muted rounded-xl px-4 py-3 mb-3 text-sm text-foreground">
                <p className="font-black text-base mb-0.5 flex items-center justify-center gap-1.5"><KloverIcon name="badge-blossom" className="h-4 w-4 shrink-0" />{isAr ? "خطوة واحدة قبل الحصة المجانية" : isId ? "Satu langkah lagi menuju kelas gratismu" : de("One step from your free class")}</p>
                <p className="text-muted-foreground text-xs">{isAr ? "إنشاء حساب مجاني، ثم اختيار الموعد." : isId ? "Buat akun gratis, lalu pilih jadwalmu." : de("Create a free account, then pick your slot.")}</p>
              </div>
            )}
            <CardTitle className="text-2xl">{t("auth.createAccount") || "Create Account"}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {learning && learning !== "korean" || redirectTo?.startsWith("/hu")
                ? (isAr ? "حساب مجاني واحد لتبدأ التعلم" : isId ? "Satu akun gratis untuk mulai belajar" : de("One free account to start learning"))
                : t("auth.signUpSubtitle") || "Join Klovers and start learning Korean today"}
            </p>
            {/* Benefit pills */}
            <div className={`flex-wrap justify-center gap-2 pt-3 ${learning && learning !== "korean" || redirectTo?.startsWith("/hu") ? "hidden" : "flex"}`}>
              {(isAr ? ["اختبار مستوى مجاني", "ألعاب تعليمية تفاعلية", "كتاب دراسي كامل"] : isId ? ["Tes penempatan gratis", "Game belajar interaktif", "Akses buku pelajaran lengkap"] : ["Free placement test", "Interactive learning games", "Full textbook access"].map((x) => de(x))).map((b, i) => {
                const pillIcon = PILL_ICONS[i] ?? "growth-chart";
                return (
                  <span key={b} className="inline-flex items-center gap-1 text-[11px] bg-muted text-muted-foreground px-2.5 py-1 rounded-full font-medium">
                    <KloverIcon name={pillIcon} className="h-3 w-3" />
                    {b}
                  </span>
                );
              })}
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignUp} className="space-y-4">
              {/* Labels are visually hidden: the design shows the placeholder
                  only, but a placeholder is not an accessible name and
                  disappears as soon as she types. */}
              <label htmlFor="signup-name" className="sr-only">{t("auth.fullName") || "Full Name"}</label>
              <Input
                id="signup-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder={t("auth.fullName") || "Full Name"}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <label htmlFor="signup-email" className="sr-only">{t("auth.email") || "Email"}</label>
              <Input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder={t("auth.email") || "Email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <label htmlFor="signup-password" className="sr-only">{t("auth.password") || "Password"}</label>
              <Input
                id="signup-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder={t("auth.password") || "Password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
              {password.length > 0 && (() => {
                const strength = password.length >= 10 && /[A-Z]/.test(password) && /[0-9]/.test(password) ? 3
                  : password.length >= 8 ? 2
                  : 1;
                const labels = isAr
                  ? ["ضعيفة", "جيدة", "قوية"]
                  : isId
                  ? ["Lemah", "Baik", "Kuat"]
                  : ["Weak", "Good", "Strong"];
                // Palette only: pink = weak, yellow = good, neon green = strong (fills).
                const colors = ["bg-wrong-graphic", "bg-klovers-yellow", "bg-klovers-green"];
                return (
                  <div className="space-y-1">
                    <div className="flex gap-1">
                      {[1, 2, 3].map((s) => (
                        <div key={s} className={`h-1 flex-1 rounded-full transition-colors duration-200 ${s <= strength ? colors[strength - 1] : "bg-muted"}`} />
                      ))}
                    </div>
                    <p className="text-xs font-medium text-foreground">
                      {labels[strength - 1]}
                    </p>
                  </div>
                );
              })()}
              <label htmlFor="signup-phone" className="sr-only">
                {isAr ? "رقم الواتساب (اختياري)" : isId ? "Nomor WhatsApp (opsional)" : de("WhatsApp number (optional)")}
              </label>
              <Input
                id="signup-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                dir="ltr"
                autoComplete="tel"
                placeholder={isAr ? "رقم الواتساب (اختياري)" : isId ? "Nomor WhatsApp (opsional)" : de("WhatsApp number (optional)")}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={30}
                className="text-start"
              />
              <Select value={learning} onValueChange={setLearning}>
                <SelectTrigger aria-required="true" aria-label={isAr ? "أي لغة تريد أن تتعلم؟" : isId ? "Bahasa apa yang ingin kamu pelajari?" : de("Which language do you want to learn?")}>
                  <SelectValue placeholder={isAr ? "أي لغة تريد أن تتعلم؟" : isId ? "Bahasa apa yang ingin kamu pelajari?" : de("Which language do you want to learn?")} />
                </SelectTrigger>
                <SelectContent>
                  {LEARNING_LANGUAGES.map((l) => (
                    <SelectItem key={l.value} value={l.value}>{l[language as "en" | "ar" | "id"] ?? de(l.en)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {redirectTo !== "/trial-booking" && learning === "korean" && (
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger aria-label={isAr ? "مستوى اللغة الكورية (اختياري)" : isId ? "Level bahasa Korea (opsional)" : de("Korean level (optional)")}>
                    <SelectValue placeholder={isAr ? "مستوى اللغة الكورية (اختياري)" : isId ? "Level bahasa Korea (opsional)" : de("Korean level (optional)")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not_sure">{isAr ? "غير محدد بعد" : isId ? "Belum yakin" : de("Not sure yet")}</SelectItem>
                    {LEVEL_SELECT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (t("auth.creatingAccount") || "Creating account...") : (t("auth.signUp") || "Sign Up")}
              </Button>
              <p className="text-sm text-center text-muted-foreground">
                {t("auth.alreadyHaveAccount") || "Already have an account?"}{" "}
                <Link
                  to={redirectTo ? `/login?redirect=${encodeURIComponent(redirectTo)}` : "/login"}
                  className="text-foreground font-semibold underline"
                >
                  {t("auth.logIn") || "Log In"}
                </Link>
              </p>
              <p className="text-sm text-center text-muted-foreground">
                <Link
                  to={withRedirect("/forgot-password", redirectTo)}
                  className="text-foreground font-semibold underline"
                >
                  {t("auth.forgotPassword") || "Forgot password?"}
                </Link>
              </p>
            </form>
          </CardContent>
        </Card>

        {/* 24 Sep 2026: the mini testimonial that sat here was removed.
            It matched no real review, and Klovers never invents reviews. */}

        </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default SignUpPage;
