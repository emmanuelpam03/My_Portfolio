import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://emmanuelpam.com";
  const routes = ["", "/projects", "/experiences", "/photos", "/about"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date("2026-11-30T00:00:00.000Z"),
  }));
  const projectRoutes = projects.map((project) => ({
    url: `${baseUrl}/projects/${project.slug}`,
    lastModified: new Date("2026-11-30T00:00:00.000Z"),
  }));
  return [...routes, ...projectRoutes];
}
