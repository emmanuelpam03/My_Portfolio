import { z } from "zod";

export const linkedinUrlSchema = z.preprocess(
  (value: unknown) => {
    if (typeof value !== "string") return value;

    const trimmed = value.trim();
    if (!trimmed || /^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  },
  z.string()
    .url()
    .refine((value) => {
      if (!URL.canParse(value)) return false;
      const hostname = new URL(value).hostname.toLowerCase();
      return hostname === "linkedin.com" || hostname.endsWith(".linkedin.com");
    }, "Enter a LinkedIn profile URL.")
    .optional()
    .or(z.literal("")),
);
