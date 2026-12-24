/**
 * Saves the open trial times of Hungarian, English and Arabic into the build
 * (dist/trial-times.json), so the booking form has something to show at once
 * while the live list loads behind it (24 Dec 2026: on a quiet server the first
 * visitor waited 9 seconds). PersonalTrialBooking.tsx replaces it with the live
 * list and never offers a saved time that has passed.
 *
 * Never fails the build: without the file the form simply waits for the server.
 */
import { existsSync, writeFileSync } from "node:fs";

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key =
  process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const times = {};
if (url && key && existsSync("dist")) {
  for (const language of ["hungarian", "english", "arabic"]) {
    try {
      const res = await fetch(`${url}/functions/v1/book-personal-trial`, {
        method: "POST",
        headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "list", language }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.slots)) times[language] = data.slots;
      else console.warn(`   trial times: ${language} answered ${res.status}`);
    } catch (e) {
      console.warn(`   trial times: ${language} not saved (${e.message})`);
    }
  }
}
if (Object.keys(times).length) writeFileSync("dist/trial-times.json", JSON.stringify(times));
console.log(`   Trial times saved for: ${Object.keys(times).join(", ") || "none"}`);
