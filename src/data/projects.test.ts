import { describe, expect, it } from "vitest";
import { projects } from "./projects";

describe("initial project content", () => {
  it("contains the three supplied project repositories", () => {
    expect(projects.map((project) => project.slug)).toEqual([
      "linky",
      "forge",
      "clothing-e-commerce-platform",
    ]);
  });

  it("does not publish unsupported RAG completion claims", () => {
    expect(projects.find((project) => project.slug === "forge")?.description).not.toContain(
      "production",
    );
  });
});
