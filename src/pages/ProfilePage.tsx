import { de } from "@/i18n/deRuntime";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import AvatarUpload from "@/components/AvatarUpload";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Mail, Globe, GraduationCap, BookOpen, Gamepad2, CalendarDays, LayoutDashboard, LogOut, Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { getLevelByKey, getLevelSelectOptions, mapLegacyLevel } from "@/constants/levels";
import { tierCountries } from "@/lib/stripePrices";

/**
 * Taken from the pricing tiers rather than typed out here, so this page cannot
 * save a country the pricing code has no tier for. "Other" stays on the end for
 * anyone the list genuinely misses; it resolves to no tier, which is the honest
 * answer rather than a wrong one.
 */
const COUNTRIES = [
  ...Object.values(tierCountries).flat().sort((a, b) => a.localeCompare(b)),
  "Other",
];

/**
 * This page used to carry its own ladder:
 *
 *   ["A0 Absolute Beginner", "A1 Beginner", … "C2 Mastery"]
 *
 * Hardcoded, English-only on an Arabic page, led by a CEFR band that does not
 * exist, and describing the student in a vocabulary no other part of the app
 * speaks — `getLevelByKey` could not read what it saved, which is how a
 * certificate ended up unable to name its own level.
 *
 * Anything already stored in that vocabulary still has to open cleanly, so old
 * values are mapped to canonical keys on load.
 */
const CEFR_PREFIX_TO_KEY: Record<string, string> = {
  A0: "hangul",
  A1: "l1",
  A2: "l2",
  B1: "l3",
  B2: "l4",
  C1: "l5",
  C2: "l6",
};

const toCanonicalLevel = (stored: string | null | undefined): string => {
  const value = (stored ?? "").trim();
  if (!value) return "";
  if (getLevelByKey(value)) return value;

  // "A1 Beginner", "B2 Upper-Intermediate", … — the old option strings.
  const prefix = value.split(/\s+/)[0].toUpperCase();
  if (CEFR_PREFIX_TO_KEY[prefix]) return CEFR_PREFIX_TO_KEY[prefix];

  // foundation, level_1, beginner_2, …
  return mapLegacyLevel(value)?.key ?? "";
};

interface Profile {
  user_id: string;
  name: string;
  avatar_url: string;
  level: string;
  country: string;
  timezone: string;
}

const ProfilePage = () => {
  useSEO({ title: "My Profile | Klovers", description: "Manage your Klovers profile", noindex: true });
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const levelOptions = getLevelSelectOptions(language);

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [level, setLevel] = useState("");
  const [country, setCountry] = useState("");
  const [timezone, setTimezone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate("/login"); return; }
      setUserId(session.user.id);
      setEmail(session.user.email || "");

      const { data } = await supabase
        .from("profiles")
        .select("user_id, name, avatar_url, level, country, timezone")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (data) {
        setProfile(data as Profile);
        setName(data.name || "");
        setLevel(toCanonicalLevel(data.level));
        setCountry(data.country || "");
        setTimezone(data.timezone || "");
        setAvatarUrl(data.avatar_url || "");
      }
      setLoading(false);
    };
    load();
  }, [navigate]);

  const handleSave = async () => {
    if (!userId) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ name: name.trim(), level, country })
      .eq("user_id", userId);
    setSaving(false);
    if (error) {
      toast({ title: "Error", description: "Could not save profile.", variant: "destructive" });
    } else {
      toast({ title: "Profile saved!" });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 py-12 px-4">
        <div className="max-w-2xl mx-auto space-y-6">

          {/* Header */}
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold text-foreground">
                {isAr ? "ملفي الشخصي" : isId ? "Profil Saya" : de("My Profile")}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">
                {isAr ? "إدارة المعلومات الشخصية وإعدادات التعلّم" : isId ? "Kelola informasi pribadi dan pengaturan belajarmu" : de("Manage your personal information and learning settings")}
              </p>
            </div>
            {/* World mode: a small Conversation Café accent (the learners' usual table). */}
            <img
              src="/assets/cluby/cafe.webp"
              alt={isAr ? "طاولة في مقهى المحادثة بعالم كلوفرز" : isId ? "Meja di Conversation Café di dunia Klovers" : de("A table at the Conversation Café in the Klovers world")}
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="h-16 w-24 shrink-0 rounded-xl border border-border object-cover sm:h-20 sm:w-32"
            />
          </div>

          {/* Avatar + Name Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                {isAr ? "الصورة الشخصية والاسم" : isId ? "Foto & Nama" : de("Photo & Name")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <AvatarUpload
                  userId={userId}
                  currentUrl={avatarUrl}
                  name={name}
                  onUploaded={(url) => setAvatarUrl(url)}
                />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-1">{isAr ? "الاسم الكامل" : isId ? "Nama lengkap" : de("Full name")}</p>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isAr ? "إدخال الاسم" : isId ? "Masukkan namamu" : de("Enter your name")}
                    className="max-w-xs"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Email Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Mail className="h-4 w-4 text-primary" />
                {isAr ? "البريد الإلكتروني" : isId ? "Alamat Email" : de("Email Address")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 bg-muted/50 rounded-lg px-3 py-2.5">
                <span className="text-sm text-foreground font-medium">{email}</span>
                <Badge variant="secondary" className="text-xs">{isAr ? "مؤكد" : isId ? "Terverifikasi" : de("Verified")}</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {isAr ? "لتغيير البريد الإلكتروني، يُرجى التواصل مع الدعم" : isId ? "Untuk mengubah alamat email, hubungi dukungan" : de("To change your email address, contact support")}
              </p>
            </CardContent>
          </Card>

          {/* Learning Info Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-primary" />
                {isAr ? "معلومات التعلم" : isId ? "Info Belajar" : de("Learning Info")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1.5">{isAr ? "مستوى الكورية" : isId ? "Level Korea" : de("Korean Level")}</p>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger className="max-w-xs">
                    <SelectValue placeholder={isAr ? "اختيار المستوى" : isId ? "Pilih levelmu" : de("Select your level")} />
                  </SelectTrigger>
                  <SelectContent>
                    {levelOptions.map((l) => (
                      <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1.5">
                  <Globe className="h-3 w-3 inline mr-1" />
                  {isAr ? "الدولة" : isId ? "Negara" : de("Country")}
                </p>
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger className="max-w-xs">
                    <SelectValue placeholder={isAr ? "اختيار الدولة" : isId ? "Pilih negara" : de("Select country")} />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {timezone && (
                  <p className="text-xs text-muted-foreground mt-1.5">
                    {isAr ? "المنطقة الزمنية: " : isId ? "Zona waktu: " : de("Timezone: ")}
                    <span className="font-medium text-foreground">{timezone}</span>
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Save button */}
          <Button onClick={handleSave} disabled={saving} className="w-full h-11">
            {saving ? (isAr ? "جاري الحفظ..." : isId ? "Menyimpan..." : de("Saving...")) : (isAr ? "حفظ التغييرات" : isId ? "Simpan Perubahan" : de("Save Changes"))}
          </Button>

          {/* Quick Navigation */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{isAr ? "روابط سريعة" : isId ? "Tautan Cepat" : de("Quick Links")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: LayoutDashboard, label: isAr ? "لوحة التحكم" : isId ? "Dasbor" : de("Dashboard"),      href: "/dashboard" },
                  { icon: CalendarDays,    label: isAr ? "جدولي" : isId ? "Jadwalku" : de("My Schedule"),           href: "/dashboard/schedule" },
                  { icon: BookOpen,        label: isAr ? "الكتاب المدرسي" : isId ? "Buku Teks" : de("Textbook"),     href: "/textbook" },
                  { icon: Gamepad2,        label: isAr ? "الألعاب" : isId ? "Permainan" : de("Games"),               href: "/games" },
                ].map(({ icon: Icon, label, href }) => (
                  <button
                    key={href}
                    onClick={() => navigate(href)}
                    className="flex items-center gap-2 p-3 rounded-xl border border-border hover:bg-muted/50 transition-colors text-sm font-medium text-foreground text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <Icon className="h-4 w-4 text-primary shrink-0" />
                    {label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Danger zone */}
          <Card className="border-destructive/30">
            <CardContent className="pt-6">
              <Button variant="outline" onClick={handleLogout} className="gap-2 text-destructive border-destructive/30 hover:bg-destructive/5">
                <LogOut className="h-4 w-4" />
                {isAr ? "تسجيل الخروج" : isId ? "Keluar" : de("Sign Out")}
              </Button>
            </CardContent>
          </Card>

        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProfilePage;
