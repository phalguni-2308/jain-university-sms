import { describe, expect, it } from "vitest";

import { getStudentUploadError, MAX_STUDENT_UPLOAD_BYTES } from "@/lib/student-upload";

describe("student upload validation", () => {
  it("accepts a supported file at the 20 MB limit", () => {
    expect(getStudentUploadError({ size: MAX_STUDENT_UPLOAD_BYTES, type: "application/pdf" })).toBeNull();
  });

  it("rejects files larger than 20 MB", () => {
    expect(getStudentUploadError({ size: MAX_STUDENT_UPLOAD_BYTES + 1, type: "image/jpeg" })).toBe(
      "Files must be 20 MB or smaller.",
    );
  });

  it("rejects unsupported file types", () => {
    expect(getStudentUploadError({ size: 1024, type: "text/plain" })).toBe(
      "Choose a JPEG, PNG, WebP or PDF file.",
    );
  });
});