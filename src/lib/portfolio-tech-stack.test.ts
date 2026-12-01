import { describe, expect, it } from "vitest";
import { parseTechnologyInput } from "./portfolio-tech-stack";

describe("portfolio technology stack", () => {
  it("parses comma- and line-separated admin input without duplicates", () => {
    expect(parseTechnologyInput("Node.js, Express\nREST APIs\n Node.js ")).toEqual([
      "Node.js",
      "Express",
      "REST APIs",
    ]);
  });

  it("accepts an empty input to remove all saved technologies", () => {
    expect(parseTechnologyInput(" , \n ")).toEqual([]);
  });
});
