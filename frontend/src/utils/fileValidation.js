// FRONTEND ONLY: the backend must check the file again on upload.

export const ALLOWED_FILE_TYPES = [
  "image/png",
  "image/jpeg",
  "application/pdf",
];

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateUploadFile(file, requiredMessage) {
  if (!file) return requiredMessage;

  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return "Only PNG, JPG, JPEG, and PDF files are allowed.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "File size must not exceed 5 MB.";
  }

  return "";
}

// Room photos: JPG, PNG or WEBP, up to 5 MB each.
// Returns an error message, or "" when the file is fine.
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function validatePhotoFile(file) {
  if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
    return `${file.name}: only JPG, PNG, and WEBP photos are allowed.`;
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `${file.name}: each photo must be 5 MB or smaller.`;
  }

  return "";
}
