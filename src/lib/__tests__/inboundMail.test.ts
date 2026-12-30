import { describe, expect, it } from "vitest";
import { bareAddress, isOwnMail, noticeFor } from "../../../supabase/functions/_shared/inboundMail";

describe("mail to learnkorean@", () => {
  it("answers go to the person who wrote", () => {
    const n = noticeFor({ email_id: "1", from: "Sara <sara@example.com>", subject: "Trial\r\nBcc: x" }, null);
    expect(n.reply_to).toBe("sara@example.com");
    expect(n.subject).toBe("[Klovers mail] Trial Bcc: x");
    expect(n.html).toContain("resend.com/inboxes");
  });
  it("shows the text safely", () => {
    const n = noticeFor({ email_id: "1", from: "a@b.co", subject: "" }, { text: "<img onerror=1> hi" });
    expect(n.html).toContain("&lt;img onerror=1&gt; hi");
  });
  it("does not copy our own letters", () => {
    expect(isOwnMail("Klovers <learnkorean@kloversegy.com>")).toBe(true);
    expect(isOwnMail("x@notkloversegy.com")).toBe(false);
    expect(bareAddress("a@b.co")).toBe("a@b.co");
  });
});
