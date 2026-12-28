// How classes are paid (Re, 28 Dec 2026): card payment is off for now. Egypt
// pays by InstaPay or Vodafone Cash. Everyone else books first and pays later
// by bank transfer, after writing to Re for the account details.
// The account itself is never written on the site or in an automatic message.
//
// Turning cards on again: set this and CLASS_CARD_PAYMENT in
// src/lib/siteConfig.ts to true (a test keeps the two the same).
export const CLASS_CARD_PAYMENT: boolean = false;

// Same number as WHATSAPP_NUMBER in src/lib/siteConfig.ts.
export const PAY_WHATSAPP = "https://wa.me/201010003084";

export const BANK_AR = `الدفع بتحويل بنكي. للحصول على بيانات الحساب، تواصل معنا على واتساب:\n${PAY_WHATSAPP}`;
export const BANK_EN = `Payment is by bank transfer. Message us on WhatsApp for the account details:\n${PAY_WHATSAPP}`;
export const VODAFONE_AR = `فودافون كاش: تواصل معنا على واتساب للحصول على الرقم: ${PAY_WHATSAPP}`;
export const VODAFONE_EN = `Vodafone Cash: message us on WhatsApp for the number: ${PAY_WHATSAPP}`;
