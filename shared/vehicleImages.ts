export const MAX_VEHICLE_IMAGES = 6;
export const MAX_VEHICLE_IMAGE_BYTES = 5 * 1024 * 1024;

export function parseVehicleImageUrls(value: string): string[] {
  return value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean);
}
