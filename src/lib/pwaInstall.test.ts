import { describe, expect, it } from "vitest";
import { isInAppBrowser, isIos } from "./pwaInstall";

describe("pwaInstall detection", () => {
  it("spots iPhones and touch iPads, not Macs or Android", () => {
    expect(isIos("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", 5)).toBe(true);
    expect(isIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 5)).toBe(true);
    expect(isIos("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", 0)).toBe(false);
    expect(isIos("Mozilla/5.0 (Linux; Android 15)", 5)).toBe(false);
  });

  it("spots in-app browsers", () => {
    expect(isInAppBrowser("Mozilla/5.0 (iPhone) [FBAN/FBIOS;FBAV/500]")).toBe(true);
    expect(isInAppBrowser("Mozilla/5.0 (Linux; Android 15) Instagram 300")).toBe(true);
    expect(isInAppBrowser("Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile Safari/537.36")).toBe(false);
  });
});
