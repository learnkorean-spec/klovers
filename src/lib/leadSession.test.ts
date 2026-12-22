import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { captureUtmFromUrl, getAttribution, inAppSource } from "./leadSession";

const IG_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 360.0.0.30.109 (iPhone15,2; iOS 18_1)";
const FB_UA =
  "Mozilla/5.0 (Linux; Android 14; SM-S911B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/490.0.0.50.80;]";
const SAFARI_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

describe("social app browsers", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/free-trial");
  });
  afterEach(() => vi.restoreAllMocks());

  it("names the app from the user agent, and nothing for a normal browser", () => {
    expect(inAppSource(IG_UA)).toBe("instagram");
    expect(inAppSource(FB_UA)).toBe("facebook");
    expect(inAppSource(SAFARI_UA)).toBeUndefined();
  });

  it("stores Instagram as the source of an untagged visit from its app", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(IG_UA);
    captureUtmFromUrl();
    expect(getAttribution()).toMatchObject({ utm_source: "instagram", utm_medium: "in_app" });
  });

  it("keeps the tags of a tagged link", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(IG_UA);
    window.history.replaceState({}, "", "/free-trial?utm_source=instagram&utm_medium=bio");
    captureUtmFromUrl();
    expect(getAttribution()).toMatchObject({ utm_source: "instagram", utm_medium: "bio" });
  });

  it("leaves an ordinary direct visit without a source", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(SAFARI_UA);
    captureUtmFromUrl();
    expect(getAttribution().utm_source).toBeUndefined();
  });
});
