// ─── Site-wide configuration constants ───────────────────────────────────────
// Change these in ONE place and they propagate everywhere.

export const WHATSAPP_NUMBER = "201010003084"; // Update this if your number changes
export const WHATSAPP_BASE = `https://wa.me/${WHATSAPP_NUMBER}`;

export const CONTACT_EMAIL = "learnkorean@kloversegy.com";
export const SITE_URL = "https://kloversegy.com";
export const ENROLL_URL = `${SITE_URL}/enroll-now`;

export const RETURNING_STUDENT_CODE = "KLOVERSOLDSTUDENT1";

// The only manual payment method: InstaPay, to this number (Re, 22 Dec 2026).
export const INSTAPAY_NUMBER = "01126762062";

// Temporarily disable trial-confirmation emails while admin reorganizes
// existing trial leads. Flip back to `true` when ready to resume notifying
// students on confirm.
export const TRIAL_CONFIRMATION_EMAIL_ENABLED = false;
