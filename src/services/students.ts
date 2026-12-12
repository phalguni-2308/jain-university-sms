import { supabase } from "@/integrations/supabase/client";

export async function getStudents() {
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

export async function addStudent(student: {
  student_id: string;
  full_name: string;
  course: string;
  semester: string;
  batch: string;
  admission_date: string;
  status: string;
  program?: string | null;
  branch?: string | null;
  session?: string | null;
  passing_year?: number | null;
  institution_id?: number;
  photo_path?: string | null;
}) {
  const { error } = await supabase
    .from("students")
    .insert(student);

  if (error) throw error;
}

export async function deleteStudent(id: string) {
  const { error } = await supabase
    .from("students")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

export async function updateStudent(
  id: string,
  student: Partial<{
    student_id: string;
    full_name: string;
    course: string;
    semester: string;
    batch: string;
    admission_date: string;
    status: string;
    program: string | null;
    branch: string | null;
    session: string | null;
    passing_year: number | null;
    institution_id?: number;
    photo_path?: string | null;
  }>
) {
  const { error } = await supabase
    .from("students")
    .update(student)
    .eq("id", id);

  if (error) throw error;
}