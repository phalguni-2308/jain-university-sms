import { z } from "zod";

export const MAX_STUDENT_UPLOAD_BYTES = 20 * 1024 * 1024;

export const studentUploadMetadataSchema = z.object({
  size: z.number().int().nonnegative().max(MAX_STUDENT_UPLOAD_BYTES, "Files must be 20 MB or smaller."),
  type: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"], {
    message: "Choose a JPEG, PNG, WebP or PDF file.",
  }),
});

export function getStudentUploadError(file: { size: number; type: string }): string | null {
  const parsed = studentUploadMetadataSchema.safeParse(file);
  if (parsed.success) return null;
  return parsed.error.issues[0]?.message ?? "Choose a valid student file.";
}