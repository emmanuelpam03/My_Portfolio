import { describe, expect, it } from "vitest";
import { getPortfolioTechStack, parseTechnologyInput } from "./portfolio-tech-stack";

describe("portfolio technology stack", () => {
  it("omits excluded services and includes React.js beside Next.js", () => {
    expect(
      getPortfolioTechStack(
        ["Next.js", "Better Auth", "Cloudinary", "React", "TypeScript"],
        ["PostgreSQL"],
      ),
    ).toEqual(["Next.js", "React.js", "TypeScript", "Git"]);
  });

  it("uses project defaults when published projects have no technology tags", () => {
    expect(
      getPortfolioTechStack([], ["Next.js", "Cloudinary", "Prisma"]),
    ).toEqual(["Next.js", "React.js", "Prisma", "Git"]);
  });

  it("parses comma- and line-separated admin input without duplicates", () => {
    expect(parseTechnologyInput("Next.js, React.js\nGit\n Next.js ")).toEqual([
      "Next.js",
      "React.js",
      "Git",
    ]);
  });
});
