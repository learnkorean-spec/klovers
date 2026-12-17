import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import HungarianPricing from "../HungarianPricing";

const tr = (en: string) => en;

describe("HungarianPricing", () => {
  it("shows EGP for Egypt and USD for the other price groups", () => {
    render(<HungarianPricing tr={tr} ink="#111111" />);
    fireEvent.click(screen.getByRole("button", { name: "Egypt" }));
    expect(within(screen.getByTestId("tier-local")).getByText("1,750 EGP")).toBeInTheDocument();
    expect(within(screen.getByTestId("tier-regional")).getByText("$40")).toBeInTheDocument();
    expect(within(screen.getByTestId("tier-global")).getByText("$60")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Private Classes" }));
    expect(within(screen.getByTestId("tier-local")).getByText("3,250 EGP")).toBeInTheDocument();
  });

  it("shows USD on the first card for a nearby country that is not Egypt", () => {
    render(<HungarianPricing tr={tr} ink="#111111" />);
    fireEvent.click(screen.getByRole("button", { name: "Jordan" }));
    expect(within(screen.getByTestId("tier-local")).getByText("$32")).toBeInTheDocument();
  });
});
