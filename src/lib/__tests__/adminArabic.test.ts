import { describe, expect, it } from "vitest";
import { startAdminArabic, toArabic, toEnglish } from "../adminArabic";
import dict from "@/i18n/adminAr.json";
import dictEn from "@/i18n/adminEn.json";
import { BOOK_BLOCKERS, BOOK_LADDER, BOOK_RULES, BOOK_SHELF } from "@/constants/bookPlan";

const d = { ...dict, "# classes left": "فاضل # حصص" } as Record<string, string>;

describe("admin in Arabic", () => {
  it("translates known text, numbers and dates, and leaves the rest", () => {
    expect(toArabic(" My students ", d)).toBe(" طلابي ");
    expect(toArabic("3 classes left", d)).toBe("فاضل 3 حصص");
    expect(toArabic("Fri 2 Jan", d)).toBe("الجمعة 2 يناير");
    expect(toArabic("Mariam", d)).toBeNull();
    expect(toArabic("May", d)).toBeNull();
    expect(toArabic("Friday, January 8, 2027", d)).toBe("الجمعة، يناير 8، 2027");
  });
  it("fills wordings that carry names, and leaves titles alone", () => {
    expect(toArabic("Edit Mariam", d)).toBe("تعديل Mariam");
    expect(toArabic("3 of 4", d)).toBe("3 من 4");
    expect(toArabic("The Benefits of Korean Skincare", d)).toBeNull();
    expect(toArabic("Mariam has not answered about the lesson on 01 Jan. Confirm it only if they came: nothing is charged before you do.", d))
      .toContain("Mariam ما ردش على حصة 01 يناير");
  });
  it("puts the screens written in Arabic into English", () => {
    const en = dictEn as Record<string, string>;
    expect(toEnglish("طلاب نشطين", en)).toBe("Active students");
    expect(toEnglish("فاطمه", en)).toBeNull();
    expect(Object.values(en).filter((v) => /[\u0600-\u06FF]/.test(v))).toEqual([]);
  });
  it("has English for every line of the book plan", () => {
    const en = dictEn as Record<string, string>;
    const lines = [
      ...BOOK_SHELF.flatMap((b) => [b.titleAr, b.noteAr, b.statusAr]), ...BOOK_LADDER.flatMap((l) => [l.nameAr, l.statusAr]),
      ...BOOK_RULES.flatMap((r) => [r.titleAr, ...r.pointsAr]), ...BOOK_BLOCKERS.flatMap((b) => [b.titleAr, b.bodyAr.replace(/<\/?b>|\*\*/g, "")]),
    ];
    expect(lines.filter((l) => toEnglish(l, en) === null)).toEqual([]);
  });
  it("paints the page, follows changes and skips fields", async () => {
    document.body.innerHTML = '<div data-admin-root lang="ar"><button title="Refresh">Save</button></div><textarea>Save</textarea><p id="p">Paid</p>';
    document.documentElement.lang = "ar";
    const stop = startAdminArabic(d);
    expect(document.querySelector("button")!.textContent).toBe("احفظي");
    expect(document.querySelector("button")!.title).toBe("تحديث");
    expect(document.querySelector("textarea")!.textContent).toBe("Save");
    document.getElementById("p")!.firstChild!.nodeValue = "Unpaid";
    await new Promise((r) => setTimeout(r, 0));
    expect(document.getElementById("p")!.textContent).toBe("مش مدفوع");
    stop();
    document.documentElement.lang = "en";
  });
});
