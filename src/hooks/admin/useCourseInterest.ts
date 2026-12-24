import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { COURSE_LANGUAGES } from "@/lib/courses";

export interface CourseInterest {
  user_id: string;
  course: string | null;
  start_with: string | null;
}

const START: Record<string, string> = {
  trial: "Free trial", join: "Join now", explore: "Looking around", undecided: "Not sure yet",
};

/** "Hungarian · Free trial"; "" when she has not been asked. */
export const interestLabel = (i: CourseInterest | undefined): string =>
  i ? [COURSE_LANGUAGES.find((c) => c.key === i.course)?.en, i.start_with && START[i.start_with]].filter(Boolean).join(" · ") : "";

/** She asked for a trial or to join, and has no enrolment yet. */
export const wantsToStart = (i: CourseInterest | undefined, status: string): boolean =>
  status === "LEAD" && (i?.start_with === "trial" || i?.start_with === "join");

const NONE = new Map<string, CourseInterest>();

/** Answers from the first sign-in (admin_course_interest), by user id. Read only while the student list is open. */
export function useCourseInterest(enabled: boolean): Map<string, CourseInterest> {
  const { data } = useQuery({
    queryKey: ["admin", "course-interest"],
    enabled,
    staleTime: 60_000,
    queryFn: async () => {
      const { data: rows, error } = await supabase.rpc("admin_course_interest" as never);
      if (error) {
        console.error("[admin] course interest:", (error as { message: string }).message);
        throw error;
      }
      return new Map(((rows ?? []) as unknown as CourseInterest[]).map((r) => [r.user_id, r]));
    },
  });
  return data ?? NONE;
}
