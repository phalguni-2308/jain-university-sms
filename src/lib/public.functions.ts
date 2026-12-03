import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import type { Database, Tables } from "@/integrations/supabase/types";
import { verifyStudentIdSchema } from "@/lib/admin.schemas";

export type PublicInstitution = Pick<
  Tables<"institution_settings">,
  "about" | "address" | "email" | "id" | "name" | "phone" | "website"
> & { logoUrl: string | null };

function makePublicClient(url: string, key: string) {
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((value, header) => headers.set(header, value));
        }
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export const getPublicInstitution = createServerFn({ method: "GET" }).handler(async () => {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("University information is not available right now.");

  const publicClient = makePublicClient(url, key);
  const { data, error } = await publicClient
    .from("institution_settings")
    .select("id, name, address, phone, email, website, about, logo_path")
    .eq("id", 1)
    .maybeSingle();

  if (error || !data) throw new Error("University information is not available right now.");

  let logoUrl: string | null = null;
  if (data.logo_path?.startsWith("institution/logo/") && !data.logo_path.includes("..")) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signedLogo, error: signedLogoError } = await supabaseAdmin.storage
      .from("student-records")
      .createSignedUrl(data.logo_path, 300);
    if (!signedLogoError) logoUrl = signedLogo?.signedUrl ?? null;
  }

  return {
    id: data.id,
    name: data.name,
    address: data.address,
    phone: data.phone,
    email: data.email,
    website: data.website,
    about: data.about,
    logoUrl,
  } satisfies PublicInstitution;
});

export const verifyStudentRecord = createServerFn({ method: "POST" })
  .inputValidator((input) => verifyStudentIdSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: student, error } = await supabaseAdmin
      .from("students")
      .select("id, student_id, full_name, course, semester, batch, admission_date, status, photo_path, institution_id")
      .eq("student_id", data.studentId)
      .maybeSingle();

    if (error) throw new Error("Student verification is temporarily unavailable.");
    if (!student) return null;

    const { data: institution } = await supabaseAdmin
      .from("institution_settings")
      .select("name")
      .eq("id", student.institution_id)
      .maybeSingle();

    let photoUrl: string | null = null;
    const expectedPhotoPrefix = `students/${student.id}/photo/`;
    if (student.photo_path?.startsWith(expectedPhotoPrefix) && !student.photo_path.includes("..")) {
      const { data: signedPhoto, error: signedPhotoError } = await supabaseAdmin.storage
        .from("student-records")
        .createSignedUrl(student.photo_path, 300);
      if (!signedPhotoError) photoUrl = signedPhoto?.signedUrl ?? null;
    }

    return {
      studentId: student.student_id,
      fullName: student.full_name,
      course: student.course,
      semester: student.semester,
      batch: student.batch,
      admissionDate: student.admission_date,
      status: student.status,
      institutionName: institution?.name ?? "JAIN (Deemed-to-be University)",
      photoUrl,
    };
  });