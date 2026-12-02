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
