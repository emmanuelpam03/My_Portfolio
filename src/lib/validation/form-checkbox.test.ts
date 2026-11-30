import { describe, expect, it } from "vitest";
import { formCheckboxSchema } from "./form-checkbox";

describe("form checkbox validation", () => {
  it("defaults an unchecked checkbox to false", () => {
    expect(formCheckboxSchema.parse(undefined)).toBe(false);
  });

  it("accepts a checked checkbox value", () => {
    expect(formCheckboxSchema.parse("true")).toBe(true);
  });
});
