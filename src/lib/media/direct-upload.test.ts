import { afterEach, expect, it, vi } from "vitest";
import { uploadDirectImage } from "./direct-upload";

afterEach(() => vi.unstubAllGlobals());

it("sends a file above the Server Action limit directly to Cloudinary", async () => {
  const file = new File([new Uint8Array(2 * 1024 * 1024)], "photo.jpg", { type: "image/jpeg" });
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ public_id: "photos/example", version: 1, signature: "receipt" }),
  });
  vi.stubGlobal("fetch", fetchMock);

  await expect(uploadDirectImage(file, {
    cloudName: "example",
    apiKey: "key",
    parameters: {
      asset_folder: "photos",
      public_id: "photos/example",
      timestamp: "123",
      allowed_formats: "jpg",
      overwrite: "false",
    },
    signature: "upload-signature",
  })).resolves.toEqual({ publicId: "photos/example", version: 1, signature: "receipt" });

  expect(fetchMock).toHaveBeenCalledOnce();
  const [url, request] = fetchMock.mock.calls[0];
  expect(url).toBe("https://api.cloudinary.com/v1_1/example/image/upload");
  expect(request.method).toBe("POST");
  expect(request.body.get("file")).toBe(file);
  expect(request.body.get("signature")).toBe("upload-signature");
  expect(request.body.get("asset_folder")).toBe("photos");
  expect(request.body.get("public_id")).toBe("photos/example");
});
