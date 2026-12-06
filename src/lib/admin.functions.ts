import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Tables } from "@/integrations/supabase/types";
import {
  addDocumentSchema,
  documentIdSchema,
  institutionFormSchema,
  studentFilePathSchema,
  studentIdSchema,
  studentSearchSchema,
  updateStudentSchema,
} from "@/lib/admin.schemas";

async function signStudentPhotos<T extends { photo_path: string | null }>(
  client: SupabaseClient<Database>,
  rows: T[],
) {
  const paths = [...new Set(rows.flatMap((row) => (row.photo_path ? [row.photo_path] : [])))];
  const urls = new Map<string, string>();

  if (paths.length > 0) {
    const { data, error } = await client.storage.from("student-records").createSignedUrls(paths, 300);
    if (error) throw new Error("Student photos could not be loaded.");
    for (const entry of data ?? []) {
      if (entry.path && entry.signedUrl) urls.set(entry.path, entry.signedUrl);
    }
  }

  return rows.map((row) => ({
    ...row,
    photoUrl: row.photo_path ? (urls.get(row.photo_path) ?? null) : null,
  }));
}

export const getDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [total, active, graduated, recent] = await Promise.all([
      context.supabase.from("students").select("id", { count: "exact", head: true }),
      context.supabase.from("students").select("id", { count: "exact", head: true }).eq("status", "active"),
      context.supabase.from("students").select("id", { count: "exact", head: true }).eq("status", "graduated"),
      context.supabase
        .from("students")
        .select("id, institution_id, student_id, full_name, course, semester, batch, admission_date, status, photo_path, created_at, updated_at")
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    if (total.error || active.error || graduated.error || recent.error) {
      throw new Error("Dashboard information could not be loaded.");
    }

    const recentStudents = await signStudentPhotos(context.supabase, recent.data ?? []);
    return {
      total: total.count ?? 0,
      active: active.count ?? 0,
      graduated: graduated.count ?? 0,
      recent: recentStudents,
    };
  });

export const listStudents = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => studentSearchSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase.rpc("search_students", {
      p_query: data.search,
      p_page: data.page,
      p_page_size: 20,
    });
    if (error) throw new Error("Student records could not be loaded.");

    const resultRows = rows ?? [];
    const photoRows = resultRows.map((row) => ({ ...row, updated_at: row.created_at }));
    const photos = await signStudentPhotos(context.supabase, photoRows);
    const firstRow = resultRows[0];
    return {
      students: photos,
      total: firstRow?.total_count ?? 0,
      page: data.page,
      pageSize: 20,
    };
  });

export const createStudentRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => updateStudentSchema.omit({ id: true }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: student, error } = await context.supabase
      .from("students")
      .insert({
        student_id: data.studentId,
        full_name: data.fullName,
        course: data.course,
        semester: data.semester,
        batch: data.batch,
        admission_date: data.admissionDate,
        status: data.status,
      })
      .select("id, student_id, full_name, course, semester, batch, admission_date, status, photo_path, created_at, updated_at, institution_id")
      .single();
    if (error || !student) throw new Error("Student record could not be saved.");
    return student;
  });

export const updateStudentRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => updateStudentSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { id, ...fields } = data;
    const { data: student, error } = await context.supabase
      .from("students")
      .update({
        student_id: fields.studentId,
        full_name: fields.fullName,
        course: fields.course,
        semester: fields.semester,
        batch: fields.batch,
        admission_date: fields.admissionDate,
        status: fields.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, student_id, full_name, course, semester, batch, admission_date, status, photo_path, created_at, updated_at, institution_id")
      .single();
    if (error || !student) throw new Error("Student record could not be updated.");
    return student;
  });

export const setStudentPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => studentFilePathSchema.parse(input))
  .handler(async ({ data, context }) => {
    const expectedPrefix = `students/${data.id}/photo/`;
    if (!data.objectPath.startsWith(expectedPrefix) || data.objectPath.includes("..")) {
      throw new Error("The uploaded photo path is not valid for this student.");
    }

    const { data: existing, error: readError } = await context.supabase
      .from("students")
      .select("photo_path")
      .eq("id", data.id)
      .maybeSingle();
    if (readError || !existing) throw new Error("Student record could not be found.");

    const { error: updateError } = await context.supabase
      .from("students")
      .update({ photo_path: data.objectPath, updated_at: new Date().toISOString() })
      .eq("id", data.id);
    if (updateError) throw new Error("The student photo could not be saved.");

    if (existing.photo_path && existing.photo_path !== data.objectPath) {
      const { error: removeError } = await context.supabase.storage
        .from("student-records")
        .remove([existing.photo_path]);
      if (removeError) console.error("An older student photo could not be removed.");
    }
    return { saved: true };
  });

export const addStudentDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => addDocumentSchema.parse(input))
  .handler(async ({ data, context }) => {
    const expectedPrefix = `students/${data.studentId}/documents/`;
    if (!data.objectPath.startsWith(expectedPrefix) || data.objectPath.includes("..")) {
      throw new Error("The uploaded document path is not valid for this student.");
    }

    const { data: document, error } = await context.supabase
      .from("student_documents")
      .insert({
        student_id: data.studentId,
        object_path: data.objectPath,
        file_name: data.fileName,
      })
      .select("id, student_id, object_path, file_name, uploaded_at")
      .single();
    if (error || !document) throw new Error("The student document could not be saved.");
    return document;
  });

export const listStudentDocuments = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => studentIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("student_documents")
      .select("id, student_id, object_path, file_name, uploaded_at")
      .eq("student_id", data.id)
      .order("uploaded_at", { ascending: false })
      .limit(50);
    if (error) throw new Error("Student documents could not be loaded.");

    const documents = rows ?? [];
    if (documents.length === 0) return [];
    const { data: signedLinks, error: signingError } = await context.supabase.storage
      .from("student-records")
      .createSignedUrls(documents.map((document) => document.object_path), 300);
    if (signingError) throw new Error("Student documents could not be opened.");

    const links = new Map<string, string>();
    for (const link of signedLinks ?? []) {
      if (link.path && link.signedUrl) links.set(link.path, link.signedUrl);
    }
    return documents.map((document) => ({
      ...document,
      signedUrl: links.get(document.object_path) ?? null,
    }));
  });

export const deleteStudentDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => documentIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: document, error: readError } = await context.supabase
      .from("student_documents")
      .select("object_path")
      .eq("id", data.id)
      .maybeSingle();
    if (readError || !document) throw new Error("Student document could not be found.");

    const { error: deleteError } = await context.supabase
      .from("student_documents")
      .delete()
      .eq("id", data.id);
    if (deleteError) throw new Error("Student document could not be deleted.");

    const { error: removeError } = await context.supabase.storage
      .from("student-records")
      .remove([document.object_path]);
    if (removeError) console.error("A deleted student document could not be removed from storage.");
    return { deleted: true };
  });

export const deleteStudentRecord = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => studentIdSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: student, error: studentError } = await context.supabase
      .from("students")
      .select("photo_path")
      .eq("id", data.id)
      .maybeSingle();
    if (studentError || !student) throw new Error("Student record could not be found.");

    const { data: documents, error: documentsError } = await context.supabase
      .from("student_documents")
      .select("object_path")
      .eq("student_id", data.id);
    if (documentsError) throw new Error("Student documents could not be loaded.");

    const paths = [
      ...(student.photo_path ? [student.photo_path] : []),
      ...(documents ?? []).map((document) => document.object_path),
    ];
    const { error: deleteError } = await context.supabase
      .from("students")
      .delete()
      .eq("id", data.id);
    if (deleteError) throw new Error("Student record could not be deleted.");

    if (paths.length > 0) {
      const { error: removeError } = await context.supabase.storage
        .from("student-records")
        .remove(paths);
      if (removeError) console.error("Some files for a deleted student could not be removed from storage.");
    }
    return { deleted: true };
  });

export const saveInstitutionSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => institutionFormSchema.parse(input))
  .handler(async ({ data, context }) => {
    const { data: institution, error } = await context.supabase
      .from("institution_settings")
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq("id", 1)
      .select("id, name, address, phone, email, website, about, logo_path, updated_at")
      .single();
    if (error || !institution) throw new Error("University information could not be saved.");
    return institution;
  });

export const setInstitutionLogo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => studentFilePathSchema.pick({ objectPath: true }).parse(input))
  .handler(async ({ data, context }) => {
    if (!data.objectPath.startsWith("institution/logo/") || data.objectPath.includes("..")) {
      throw new Error("The uploaded logo path is not valid.");
    }

    const { data: existing, error: readError } = await context.supabase
      .from("institution_settings")
      .select("logo_path")
      .eq("id", 1)
      .single();
    if (readError || !existing) throw new Error("University information could not be loaded.");

    const { error: updateError } = await context.supabase
      .from("institution_settings")
      .update({ logo_path: data.objectPath, updated_at: new Date().toISOString() })
      .eq("id", 1);
    if (updateError) throw new Error("The university logo could not be saved.");

    if (existing.logo_path && existing.logo_path !== data.objectPath) {
      const { error: removeError } = await context.supabase.storage
        .from("student-records")
        .remove([existing.logo_path]);
      if (removeError) console.error("An older university logo could not be removed.");
    }
    return { saved: true };
  });