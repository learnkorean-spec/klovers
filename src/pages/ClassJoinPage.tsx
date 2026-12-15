import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

/** /class/:token. Records attendance for a trial student, then opens the class room. */
export default function ClassJoinPage() {
  const { token } = useParams();
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase.rpc as any)("join_trial_class", { p_token: token });
      if (!active) return;
      const room = (data as { url?: string | null } | null)?.url;
      if (error || !room || !/^https:\/\//.test(room)) return setFailed(true);
      setUrl(room);
      window.location.replace(room);
    })();
    return () => { active = false; };
  }, [token]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 p-6 text-center">
      {failed ? (
        <>
          <p dir="rtl">تعذّر فتح الحصة. راسلنا على واتساب وسنرسل إليك الرابط.</p>
          <p>We could not open the class. Message us on WhatsApp and we will send you the link.</p>
          <a className="underline font-bold" href="https://wa.me/201010003084">WhatsApp</a>
        </>
      ) : (
        <>
          <p dir="rtl">جارٍ فتح الحصة...</p>
          <p>Opening your class...</p>
          {url && <a className="underline font-bold" href={url}>ادخل الحصة / Join the class</a>}
        </>
      )}
    </main>
  );
}
