import { describe, expect, it } from "vitest";
import { appendImageUrl, describeImageUploadError, getScaledImageDimensions, MAX_IMAGE_DIMENSION, MAX_INLINE_IMAGE_BYTES, uploadImagesSequentially } from "./imageUpload";

describe("image upload sizing", () => {
  it("scales landscape images below the configured long-edge limit", () => {
    expect(getScaledImageDimensions(4032, 3024)).toEqual({ width: 1920, height: 1440 });
    expect(MAX_IMAGE_DIMENSION).toBe(1920);
  });

  it("scales portrait images while preserving their aspect ratio", () => {
    expect(getScaledImageDimensions(3024, 4032)).toEqual({ width: 1440, height: 1920 });
  });

  it("does not enlarge smaller images", () => {
    expect(getScaledImageDimensions(1200, 800)).toEqual({ width: 1200, height: 800 });
  });

  it("keeps the inline request payload budget below the serverless request cap", () => {
    expect(MAX_INLINE_IMAGE_BYTES).toBe(2_800_000);
  });

  it("explains an HTTP 413 as an oversized import request", () => {
    expect(describeImageUploadError(new Error("HTTP 413 Payload Too Large")))
      .toContain("limite du serveur");
  });

  it("preserves validation and storage messages returned by the API", () => {
    expect(describeImageUploadError(new Error("Le contenu du fichier ne correspond pas au format annoncé.")))
      .toBe("Le contenu du fichier ne correspond pas au format annoncé.");
  });

  it("explains network failures without hiding the upload error", () => {
    expect(describeImageUploadError(new Error("Failed to fetch")))
      .toContain("L’API n’a pas pu être jointe");
  });

  it("rejects invalid dimensions", () => {
    expect(() => getScaledImageDimensions(0, 100)).toThrow(RangeError);
  });

  it("appends imported URLs without discarding images already in the draft", () => {
    expect(appendImageUrl("https://example.com/old.jpg", "https://example.com/new.jpg"))
      .toBe("https://example.com/old.jpg\nhttps://example.com/new.jpg");
  });

  it("keeps each successfully uploaded URL when a later file fails", async () => {
    const saved: string[] = [];
    const upload = uploadImagesSequentially(
      ["first", "second", "third"],
      async (_file, index) => {
        if (index === 1) throw new Error("Storage indisponible");
        return `https://example.com/${index}.jpg`;
      },
      url => saved.push(url),
    );

    await expect(upload).rejects.toThrow("Storage indisponible");
    expect(saved).toEqual(["https://example.com/0.jpg"]);
  });
});
