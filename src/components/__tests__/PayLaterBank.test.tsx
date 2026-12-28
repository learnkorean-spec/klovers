import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

const invoke = vi.hoisted(() => vi.fn(async () => ({ data: { status: "waiting", needed: 2 }, error: null })));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { functions: { invoke } } }));
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "en" }) }));
vi.mock("@/lib/leadTracking", () => ({ trackAndOpenWhatsApp: vi.fn() }));
import PayLaterCard from "@/components/PayLaterCard";

describe("booking outside Egypt", () => {
  it("books first, then offers WhatsApp for the bank details", async () => {
    const onBook = vi.fn();
    render(<MemoryRouter><PayLaterCard bank isGroup booking={() => ({ duration: 1 })} onBook={onBook} /></MemoryRouter>);
    expect(screen.queryByText(/WhatsApp$/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Book now, pay later" }));
    const link = await screen.findByRole("link", { name: "Ask for the bank details on WhatsApp" });
    expect(link.getAttribute("href")).toContain("wa.me/201010003084?text=");
    expect(onBook).toHaveBeenCalledOnce();
    expect(invoke).toHaveBeenCalledWith("pay-later", { body: { action: "card", duration: 1 } });
  });
});
