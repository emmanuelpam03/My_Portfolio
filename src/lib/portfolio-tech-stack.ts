const excludedTechnologies = new Set(["Authentication", "Better Auth", "Cloudinary"]);

export function parseTechnologyInput(value: string) {
  return [...new Set(value.split(/[,\n]+/).map((technology) => technology.trim()).filter(Boolean))];
}

export function getPortfolioTechStack(
  projectTechnologies: readonly string[],
  fallbackTechnologies: readonly string[],
) {
  const source = projectTechnologies.length > 0 ? projectTechnologies : fallbackTechnologies;
  const technologies = [...new Set(
    source
      .filter((technology) => !excludedTechnologies.has(technology))
      .map((technology) =>
        ["react", "react.js", "reactjs"].includes(technology.toLowerCase())
          ? "React.js"
          : technology,
      ),
  )];

  if (!technologies.includes("React.js")) {
    const nextIndex = technologies.indexOf("Next.js");
    technologies.splice(nextIndex < 0 ? 0 : nextIndex + 1, 0, "React.js");
  }
  if (!technologies.includes("Git")) technologies.push("Git");

  return technologies;
}
