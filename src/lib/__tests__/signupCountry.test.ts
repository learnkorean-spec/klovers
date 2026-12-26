import { describe, it, expect } from "vitest";
import { countryNameFromCode } from "../signupCountry";

describe("countryNameFromCode", () => {
  it("turns a code into the English name profiles already use", () => {
    expect(countryNameFromCode("EG")).toBe("Egypt");
    expect(countryNameFromCode("my")).toBe("Malaysia");
    expect(countryNameFromCode("US")).toBe("United States");
  });
  it("returns null for anything that is not a real answer", () => {
    expect(countryNameFromCode(null)).toBeNull();
    expect(countryNameFromCode("")).toBeNull();
    expect(countryNameFromCode("XX")).toBeNull();
    expect(countryNameFromCode("T1")).toBeNull();
    expect(countryNameFromCode("Egypt")).toBeNull();
  });
});
