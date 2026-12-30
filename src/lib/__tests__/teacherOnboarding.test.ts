import { describe, expect, it } from "vitest";
import {
  availabilityReady, buildTeacherEmail, TEACHER_WHATSAPP, cleanAvailability, cleanLink, cleanTimezone, parseApplication, profileReady,
} from "../../../supabase/functions/_shared/teacherOnboarding";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import { TEACHABLE_LEVELS } from "@/lib/teacherCourses";

const good = {
  full_name: " Test Person ", email: "Test@Example.com", languages: ["korean"], course_levels: TEACHABLE_LEVELS.map((l) => l.key),
  years_experience: "starting", availability: { mon: ["evening", "bogus"], nope: ["morning"] }, timezone: "Africa/Cairo",
};

describe("teacher application rules", () => {
  it("accepts a full application and every level the page offers", () => {
    const r = parseApplication(good);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.row.email).toBe("test@example.com");
    expect(r.row.course_levels).toHaveLength(TEACHABLE_LEVELS.length);
    expect(r.row.availability).toEqual({ mon: ["evening"] });
    expect(r.row).not.toHaveProperty("status");
  });
  it("names what is missing", () => {
    const r = parseApplication({});
    expect(r).toEqual({ ok: false, missing: ["full_name", "email", "languages", "course_levels", "years_experience"] });
  });
  it("keeps only web links and real time zones", () => {
    expect(cleanLink("javascript:alert(1)")).toBeNull();
    expect(cleanLink("youtu.be/abc")).toBe("https://youtu.be/abc");
    expect(cleanTimezone("Mars/Base")).toBeNull();
    expect(cleanTimezone("Asia/Kuala_Lumpur")).toBe("Asia/Kuala_Lumpur");
    expect(cleanAvailability("x")).toEqual({});
  });
  it("counts the profile as ready only with a photo and a real bio", () => {
    expect(profileReady({ photo_url: "x", bio: "short" })).toBe(false);
    expect(profileReady({ photo_url: "x", bio: "a".repeat(40) })).toBe(true);
    expect(availabilityReady({ availability: {}, timezone: "Africa/Cairo" })).toBe(false);
  });
  it("writes the email in the applicant's language, escaped, with no long dashes", () => {
    for (const lang of ["en", "ar", "id", "de", "zh"]) for (const kind of ["received", "accepted"] as const) {
      const m = buildTeacherEmail(kind, lang, "<b>Sam</b>", "https://kloversegy.com/teach-with-us/my/x");
      expect(m.html).not.toContain("<b>Sam");
      expect(m.html + m.subject + m.text).not.toMatch(/[—–]/);
      expect(m.text).toContain("/teach-with-us/my/x");
      expect(TEACHER_WHATSAPP).toBe(WHATSAPP_BASE);
      expect(m.html).toContain(WHATSAPP_BASE);
      expect(m.text).toContain(WHATSAPP_BASE);
    }
  });
  it("promises an answer within one week in every language of the page", () => {
    const week = { en: "within one week", ar: "خلال أسبوع", id: "dalam satu minggu", de: "innerhalb einer Woche", zh: "一周内" };
    for (const [lang, words] of Object.entries(week)) {
      const m = buildTeacherEmail("received", lang, "Sam", "https://kloversegy.com/teach-with-us/my/x");
      expect(m.text).toContain(words);
      expect(m.html).toContain(words);
      expect(parseApplication({ ...good, ui_language: lang }).row?.ui_language).toBe(lang);
    }
  });
});
