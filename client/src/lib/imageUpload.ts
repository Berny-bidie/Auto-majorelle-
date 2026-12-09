import { MAX_VEHICLE_IMAGE_BYTES } from "@shared/vehicleImages";

export const MAX_INLINE_IMAGE_BYTES = 2_800_000;
export const MAX_IMAGE_DIMENSION = 1920;

export function appendImageUrl(images: string, url: string): string {
  const urls = images.split(/[\n,]/).map(value => value.trim()).filter(Boolean);
  return urls.includes(url) ? urls.join("\n") : [...urls, url].join("\n");
}

export async function uploadImagesSequentially<T>(
  files: readonly T[],
  uploadOne: (file: T, index: number) => Promise<string>,
  onUploaded: (url: string, file: T, index: number) => void,
): Promise<string[]> {
  const urls: string[] = [];
  for (let index = 0; index < files.length; index++) {
    const file = files[index]!;
    const url = await uploadOne(file, index);
    urls.push(url);
    onUploaded(url, file, index);
  }
  return urls;
}

export function describeImageUploadError(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  const normalized = message.toLowerCase();
  if (/\b413\b|payload too large|request entity too large|request body.{0,20}large/.test(normalized)) {
    return "La requête d’import dépasse la limite du serveur. Choisissez une photo plus légère, puis réessayez.";
  }
  if (/failed to fetch|networkerror|fetch failed|network request failed/.test(normalized)) {
    return "L’API n’a pas pu être jointe. Vérifiez la connexion puis réessayez.";
  }
  return message || "Le téléversement de la photo a échoué.";
}

export function getScaledImageDimensions(width: number, height: number, maxDimension = MAX_IMAGE_DIMENSION) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0 || maxDimension <= 0) {
    throw new RangeError("Dimensions d’image invalides.");
  }
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Lecture de la photo impossible."));
    reader.onerror = () => reject(new Error("Lecture de la photo impossible."));
    reader.readAsDataURL(blob);
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(resolve, type, quality));
}

async function openImage(file: File) {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file);
    return { source: bitmap as CanvasImageSource, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("Le navigateur ne peut pas lire cette photo."));
      image.src = url;
    });
    return { source: image as CanvasImageSource, width: image.naturalWidth, height: image.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

export async function prepareImageDataUrl(file: File): Promise<string> {
  const supportedTypes = ["image/jpeg", "image/png", "image/webp"];
  if (!supportedTypes.includes(file.type)) {
    throw new Error("Choisissez une image JPEG, PNG ou WebP.");
  }
  if (file.size <= 0 || file.size > MAX_VEHICLE_IMAGE_BYTES) {
    throw new Error("Chaque photo doit faire 5 Mo maximum.");
  }
  if (file.size <= MAX_INLINE_IMAGE_BYTES) return readAsDataUrl(file);

  const image = await openImage(file);
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Le navigateur ne peut pas optimiser cette photo.");

    const edgeSizes = [MAX_IMAGE_DIMENSION, 1600, 1280, 1024];
    const qualities = [0.84, 0.76, 0.68, 0.60];
    const outputTypes = ["image/webp", "image/jpeg"];

    for (const edge of edgeSizes) {
      const dimensions = getScaledImageDimensions(image.width, image.height, edge);
      canvas.width = dimensions.width;
      canvas.height = dimensions.height;
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image.source, 0, 0, canvas.width, canvas.height);

      for (const type of outputTypes) {
        for (const quality of qualities) {
          const blob = await canvasToBlob(canvas, type, quality);
          if (!blob || !["image/webp", "image/jpeg"].includes(blob.type)) continue;
          if (blob.size <= MAX_INLINE_IMAGE_BYTES) return readAsDataUrl(blob);
        }
      }
    }
    throw new Error("La photo reste trop volumineuse après optimisation. Choisissez une image de résolution plus faible.");
  } finally {
    image.close();
  }
}
