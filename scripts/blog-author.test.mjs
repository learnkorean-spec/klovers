import { describe, it, expect } from "vitest";
import { blogByline, blogAuthorLd } from "./lib/blog-author.mjs";

describe("blog author", () => {
  it("signs every house byline with Reham's name, in the reader's script", () => {
    for (const a of ["Klovers", "Klovers Team", "فريق كلوفرز", "", null, "Reham Elshrkawy"]) {
      expect(blogByline(a, "en")).toBe("Reham Elshrkawy");
      expect(blogByline(a, "ar")).toBe("ريهام الشرقاوي");
      expect(blogAuthorLd(a)).toMatchObject({ "@type": "Person", name: "Reham Elshrkawy" });
    }
  });
  it("keeps a guest author's own name", () => {
    expect(blogByline("Aya Arafa", "ar")).toBe("Aya Arafa");
    expect(blogAuthorLd("Aya Arafa").name).toBe("Aya Arafa");
  });
});
