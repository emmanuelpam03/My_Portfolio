import { describe, expect, it } from "vitest";
import { linkedinUrlSchema } from "./profile-url";

describe("LinkedIn URL validation", () => {
  it("adds HTTPS when the URL is entered without a scheme", () => {
    expect(linkedinUrlSchema.parse("linkedin.com/in/emmanuel")).toBe(
      "https://linkedin.com/in/emmanuel",
    );
  });

  it("accepts an empty value and rejects non-LinkedIn URLs", () => {
    expect(linkedinUrlSchema.parse("")).toBe("");
    expect(() => linkedinUrlSchema.parse("not-a-linkedin-url")).toThrow();
  });
});
