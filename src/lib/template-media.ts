export const MEDIA_MAX_BYTES = 5 * 1024 * 1024;
export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/x-icon"];
export function validateMediaFile(file: { size: number; type: string }): string | null {
  if (!MEDIA_TYPES.includes(file.type)) return "Choose a JPG, PNG, WebP, GIF, or ICO image.";
  if (file.size > MEDIA_MAX_BYTES) return "Images must be 5 MB or smaller.";
  return null;
}
