import { z } from "zod";

const photoDetails = z.object({
  title: z.string().trim().min(2, "Enter a title with at least 2 characters.").max(160, "Keep the title to 160 characters or fewer."),
  alt: z.string().trim().min(3, "Enter alternative text with at least 3 characters.").max(300, "Keep the alternative text to 300 characters or fewer."),
  caption: z.string().trim().max(500, "Keep the caption to 500 characters or fewer."),
});

export function readPhotoDetails(formData: FormData) {
  return photoDetails.safeParse({
    title: formData.get("title") ?? "",
    alt: formData.get("alt") ?? "",
    caption: formData.get("caption") ?? "",
  });
}
