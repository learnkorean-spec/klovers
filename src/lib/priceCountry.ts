/**
 * The priced country a visitor's time zone names. Used to preselect the country
 * on pages that show a price; the visitor can always change it.
 */
export const PRICE_TIMEZONE_COUNTRY: Record<string, string> = {
  "Africa/Cairo": "Egypt",
  "Asia/Riyadh": "Saudi Arabia",
  "Asia/Dubai": "UAE",
  "Asia/Qatar": "Qatar",
  "Asia/Kuwait": "Kuwait",
  "Asia/Bahrain": "Bahrain",
  "Asia/Muscat": "Oman",
  "Asia/Amman": "Jordan",
  "Asia/Baghdad": "Iraq",
  "Africa/Casablanca": "Morocco",
  "Africa/Tunis": "Tunisia",
  "Africa/Algiers": "Algeria",
  "Africa/Tripoli": "Libya",
  "Europe/London": "United Kingdom",
  "Europe/Berlin": "Germany",
  "Europe/Paris": "France",
  "Europe/Budapest": "Hungary",
  "Europe/Istanbul": "Turkey",
  "America/New_York": "United States",
  "America/Chicago": "United States",
  "America/Denver": "United States",
  "America/Phoenix": "United States",
  "America/Los_Angeles": "United States",
  "America/Anchorage": "United States",
  "America/Detroit": "United States",
  "America/Indiana/Indianapolis": "United States",
  "Pacific/Honolulu": "United States",
  "America/Toronto": "Canada",
  "America/Vancouver": "Canada",
  "Australia/Sydney": "Australia",
  "Australia/Melbourne": "Australia",
  "Asia/Tokyo": "Japan",
  "Asia/Seoul": "South Korea",
  "Asia/Shanghai": "China",
  "Asia/Kuala_Lumpur": "Malaysia",
  "Asia/Jakarta": "Indonesia",
  // Asia/Bangkok is left out on purpose: Thailand and parts of Vietnam and
  // Laos share it, so it does not name one country.
  "Asia/Ho_Chi_Minh": "Vietnam",
  "Asia/Saigon": "Vietnam",
  "Asia/Manila": "Philippines",
  "Asia/Kolkata": "India",
  "Asia/Karachi": "Pakistan",
};

export const priceCountryFromTimezone = (tz: string): string | null => PRICE_TIMEZONE_COUNTRY[tz] ?? null;

/** Arabic names of the priced countries. */
export const COUNTRY_AR: Record<string, string> = {"Egypt":"مصر","Morocco":"المغرب","Tunisia":"تونس","Algeria":"الجزائر","Libya":"ليبيا","Jordan":"الأردن","Lebanon":"لبنان","Iraq":"العراق","Syria":"سوريا","Sudan":"السودان","Yemen":"اليمن","Malaysia":"ماليزيا","Indonesia":"إندونيسيا","Thailand":"تايلاند","Vietnam":"فيتنام","Philippines":"الفلبين","India":"الهند","Pakistan":"باكستان","Brazil":"البرازيل","Mexico":"المكسيك","Colombia":"كولومبيا","Argentina":"الأرجنتين","Turkey":"تركيا","UAE":"الإمارات","Saudi Arabia":"السعودية","Qatar":"قطر","Bahrain":"البحرين","Oman":"عُمان","Kuwait":"الكويت","United States":"الولايات المتحدة","United Kingdom":"المملكة المتحدة","Germany":"ألمانيا","France":"فرنسا","Hungary":"المجر","Canada":"كندا","Australia":"أستراليا","Japan":"اليابان","South Korea":"كوريا الجنوبية","China":"الصين"};
