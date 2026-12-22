import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Phone numbers students shared (profiles.phone), keyed by auth user id. */
export function useStudentPhones(userIds: string[]) {
  const ids = [...userIds].sort();
  return useQuery({
    queryKey: ["student-phones", ids],
    enabled: ids.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("user_id, phone").in("user_id", ids);
      if (error) throw error;
      const out: Record<string, string> = {};
      for (const p of data ?? []) if (p.phone) out[p.user_id] = p.phone;
      return out;
    },
  });
}
