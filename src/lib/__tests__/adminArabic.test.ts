import { describe, expect, it } from "vitest";
import { startAdminArabic, toArabic } from "../adminArabic";
import dict from "@/i18n/adminAr.json";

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
