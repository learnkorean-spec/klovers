import { describe, expect, it } from "vitest";
import { tagKorean } from "../KoreanLangTagger";

const el = (html: string) => { const d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild!; };

describe("tagKorean", () => {
  it("marks an element that holds only Korean", () => {
    const e = el("<p>안녕하세요!</p>"); tagKorean(e); expect(e.getAttribute("lang")).toBe("ko");
  });
  it("leaves mixed text and an existing lang alone", () => {
    const mixed = el("<p>안녕 means hi</p>"); tagKorean(mixed); expect(mixed.hasAttribute("lang")).toBe(false);
    const own = el('<p lang="ko-KR">안녕</p>'); tagKorean(own); expect(own.getAttribute("lang")).toBe("ko-KR");
  });
  it("takes the mark away when the text changes to another language", () => {
    const e = el("<p>물</p>"); tagKorean(e); e.textContent = "Water"; tagKorean(e); expect(e.hasAttribute("lang")).toBe(false);
  });
});
