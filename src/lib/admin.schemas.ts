import { z } from "zod";

const emailSchema = z.string().trim().email("Enter a valid email address.").max(255);

function isRealDate(value: string) {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password.").max(128),
});

export const forgotPasswordSchema = z.object({ email: emailSchema });

export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Use at least 8 characters.").max(128),
});

export const studentFormSchema = z.object({
  studentId: z
    .string()
    .trim()
    .min(1, "Enter a student ID.")
    .max(32)
    .regex(/^[A-Za-z0-9][A-Za-z0-9/-]*$/, "Use letters, numbers, slashes or hyphens only.")
    .transform((value) => value.toUpperCase()),
  fullName: z.string().trim().min(1, "Enter the student's name.").max(150),
  course: z.string().trim().min(1, "Enter a course.").max(160),
  semester: z.string().trim().min(1, "Enter a semester.").max(40),
  batch: z.string().trim().min(1, "Enter a batch.").max(40),
  admissionDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid admission date.")
    .refine(isRealDate, "Use a valid admission date."),
  status: z.enum(["active", "graduated"]),
});

export const studentSearchSchema = z.object({
  search: z.string().trim().max(80).default(""),
  page: z.number().int().min(0).max(1000).default(0),
});

export const studentIdSchema = z.object({ id: z.string().uuid() });

export const updateStudentSchema = studentIdSchema.extend(studentFormSchema.shape);

export const studentFilePathSchema = z.object({
  id: z.string().uuid(),
  objectPath: z.string().trim().min(1).max(512),
});

export const addDocumentSchema = z.object({
  studentId: z.string().uuid(),
  objectPath: z.string().trim().min(1).max(512),
  fileName: z.string().trim().min(1).max(255),
});

export const documentIdSchema = z.object({ id: z.string().uuid() });

export const institutionFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the institution name.").max(160),
  address: z.string().trim().min(1, "Enter an address.").max(300),
  phone: z
    .string()
    .trim()
    .min(3)
    .max(40)
    .regex(/^[+0-9 ()/-]+$/, "Use a phone number with digits and standard phone symbols."),
  email: emailSchema,
  website: z
    .string()
    .trim()
    .url("Enter a valid website address.")
    .max(255)
    .refine((value) => /^https?:\/\//i.test(value), "Use an HTTP or HTTPS website address."),
  about: z.string().trim().min(1, "Enter a short description.").max(2000),
});

export const verifyStudentIdSchema = z.object({
  studentId: z
    .string()
    .trim()
    .min(1)
    .max(32)
    .regex(/^[A-Za-z0-9][A-Za-z0-9/-]*$/)
    .transform((value) => value.toUpperCase()),
});