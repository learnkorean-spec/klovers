/** Colours and names of the three sister courses, for the pages they share. */
export type SisterCourse = "english" | "arabic" | "hungarian";
export const SISTER_COURSES: SisterCourse[] = ["english", "arabic", "hungarian"];

export const COURSE_BRAND: Record<SisterCourse, { name: string; ink: string; paper: string; accent: string; levels: string }> = {
  english: { name: "Voca", ink: "#650000", paper: "#FFF9EC", accent: "#FFFF00", levels: "/learn-english/levels" },
  arabic: { name: "maktub", ink: "#0b2d1f", paper: "#FFF9EC", accent: "#39FF14", levels: "/learn-arabic/levels" },
  hungarian: { name: "Buda", ink: "#0C1D2E", paper: "#FFF9EC", accent: "#FFFF00", levels: "/learn-hungarian/levels" },
};

/** The result of the level test, kept in this browser so the trial form can pass it to the teacher. */
export const levelResultKey = (course: SisterCourse) => `klovers_level_${course}`;
export const readLevelResult = (course: string): string => {
  try { return localStorage.getItem(`klovers_level_${course}`) ?? ""; } catch { return ""; }
};
