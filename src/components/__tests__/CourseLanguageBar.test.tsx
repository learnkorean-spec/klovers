import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { COURSE_LANGUAGES } from "@/lib/courses";

vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "ar" }) }));
vi.mock("@/lib/leadTracking", () => ({ logEngagementEvent: vi.fn() }));
import CourseLanguageBar from "../CourseLanguageBar";
import OtherCourses from "../OtherCourses";

describe("links between the course languages", () => {
  it("shows every language and keeps the visitor on the same step", () => {
    render(<MemoryRouter><CourseLanguageBar current="korean" target="pricing" /></MemoryRouter>);
    for (const l of COURSE_LANGUAGES) expect(screen.getByRole("link", { name: l.ar })).toHaveAttribute("href", `/ar${l.pricing}`);
    expect(screen.getByRole("link", { name: "الكورية" })).toHaveAttribute("aria-current", "page");
  });
  it("offers the other three languages, each with a course and a trial", () => {
    render(<MemoryRouter><OtherCourses current="arabic" /></MemoryRouter>);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getAllByRole("link")).toHaveLength(6);
  });
});
