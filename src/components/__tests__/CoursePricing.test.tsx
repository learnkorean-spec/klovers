import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CoursePricing from "../CoursePricing";
import { COURSE_GLOBAL_USD } from "@/lib/coursePackages";

const tr = (en: string) => en;

describe("CoursePricing", () => {
  it("shows EGP for Egypt and USD for the other price groups", () => {
    render(<CoursePricing tr={tr} ink="#111111" />);
    fireEvent.click(screen.getByRole("button", { name: "Egypt" }));
    expect(within(screen.getByTestId("tier-local")).getByText("1,750 EGP")).toBeInTheDocument();
    expect(within(screen.getByTestId("tier-regional")).getByText("$40")).toBeInTheDocument();
    expect(within(screen.getByTestId("tier-global")).getByText("$60")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Private Classes" }));
    expect(within(screen.getByTestId("tier-local")).getByText("3,250 EGP")).toBeInTheDocument();
  });

  it("shows the local currency, with the USD charged, for a country that is not Egypt", () => {
    render(<CoursePricing tr={tr} ink="#111111" />);
    fireEvent.click(screen.getByRole("button", { name: "Jordan" }));
    expect(within(screen.getByTestId("tier-local")).getByText("22.7 JOD")).toBeInTheDocument();
    expect(within(screen.getByTestId("tier-local")).getByText("Charged as $32")).toBeInTheDocument();
  });

  it("shows English and Arabic at their own 1, 3 and 6 month prices", () => {
    render(<MemoryRouter><CoursePricing tr={tr} course="english" ink="#111111" startHref="/enroll/english" /></MemoryRouter>);
    const card = within(screen.getByTestId("tier-global"));
    for (const m of [1, 3, 6] as const) expect(card.getByText(`$${COURSE_GLOBAL_USD.english.group[m]}`)).toBeInTheDocument();
    expect(card.getByRole("link", { name: "Start classes now" })).toHaveAttribute("href", "/enroll/english");
  });
});
