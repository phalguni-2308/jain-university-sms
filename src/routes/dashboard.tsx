import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, LogOut, RefreshCw, Search } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import {
  addStudent,
  deleteStudent,
  getStudents,
  updateStudent,
} from "@/services/students";

import StudentForm, {
  type StudentFormValues,
} from "@/components/students/StudentForm";
import StudentTable, {
  type Student,
} from "@/components/students/StudentTable";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
});

/**
 * Single place for user feedback. Uses alert() so it compiles without extra setup.
 * To use sonner instead, import { toast } from "sonner", mount <Toaster /> once
 * in your root layout, and replace the body with toast.success / toast.error.
 */
function notify(type: "success" | "error", message: string) {
  alert(type === "error" ? `Error: ${message}` : message);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof (error as { message: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }
  return "Something went wrong. Please try again.";
}

function DashboardPage() {
  const navigate = useNavigate();

  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>("");
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const data = await getStudents();
      setStudents((data ?? []) as unknown as Student[]);
    } catch (error) {
      setLoadError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
  }, [loadStudents]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;

    return students.filter((student) =>
      [
        student.student_id,
        student.full_name,
        student.course,
        String(student.semester ?? ""),
        student.batch,
        student.status,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [students, search]);

  // Memoized so the edit form is only reset when a different student is chosen,
  // not on every render (which would wipe what the person is typing).
  const editInitialValues = useMemo(() => {
    if (!editingStudent) return null;
    return {
      student_id: editingStudent.student_id,
      full_name: editingStudent.full_name,
      course: editingStudent.course,
      semester: String(editingStudent.semester ?? ""),
      batch: editingStudent.batch,
      admission_date: editingStudent.admission_date,
      status: editingStudent.status as StudentFormValues["status"],
      program: editingStudent.program ?? "",
      branch: editingStudent.branch ?? "",
      session: editingStudent.session ?? "",
      passing_year:
        editingStudent.passing_year !== null &&
        editingStudent.passing_year !== undefined
          ? String(editingStudent.passing_year)
          : "",
    };
  }, [editingStudent]);

  async function handleAddStudent(values: StudentFormValues) {
    try {
      await addStudent({
        ...values,
        program: values.program || null,
        branch: values.branch || null,
        session: values.session || null,
        passing_year: values.passing_year ? Number(values.passing_year) : null,
      });
      await loadStudents();
      notify("success", `${values.full_name} was added.`);
    } catch (error) {
      notify("error", getErrorMessage(error));
      // Re-throw so the form keeps the entered values for another try.
      throw error;
    }
  }

  async function handleUpdateStudent(values: StudentFormValues) {
    if (!editingStudent) return;

    try {
      await updateStudent(editingStudent.id, {
        ...values,
        program: values.program || null,
        branch: values.branch || null,
        session: values.session || null,
        passing_year: values.passing_year ? Number(values.passing_year) : null,
      });
      setEditingStudent(null);
      await loadStudents();
      notify("success", `${values.full_name} was updated.`);
    } catch (error) {
      notify("error", getErrorMessage(error));
      throw error;
    }
  }

  async function handleDeleteStudent(student: Student) {
    try {
      await deleteStudent(student.id);
      await loadStudents();
      notify("success", `${student.full_name} was deleted.`);
    } catch (error) {
      notify("error", getErrorMessage(error));
      // Re-throw so the confirmation dialog stays open.
      throw error;
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      await navigate({ to: "/" });
    } catch (error) {
      notify("error", getErrorMessage(error));
    } finally {
      setIsLoggingOut(false);
    }
  }

  const isFiltered = search.trim().length > 0;

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Admin Dashboard
            </h1>
            <p className="text-sm text-muted-foreground">Welcome Admin</p>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <LogOut className="mr-2 h-4 w-4" />
            )}
            Logout
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Add Student</CardTitle>
            <CardDescription>
              Enter the student's details. All fields are required.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StudentForm onSubmit={handleAddStudent} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="gap-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
            <div className="space-y-1.5">
              <CardTitle>Students</CardTitle>
              <CardDescription>
                {isFiltered
                  ? `${filteredStudents.length} of ${students.length} students`
                  : `${students.length} ${
                      students.length === 1 ? "student" : "students"
                    }`}
              </CardDescription>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name, ID or course"
                  className="pl-9"
                  aria-label="Search students"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => void loadStudents()}
                disabled={isLoading}
                aria-label="Refresh students"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <StudentTable
              students={filteredStudents}
              isLoading={isLoading}
              error={loadError}
              isFiltered={isFiltered}
              onEdit={setEditingStudent}
              onDelete={handleDeleteStudent}
              onRetry={() => void loadStudents()}
            />
          </CardContent>
        </Card>
      </main>

      <Dialog
        open={editingStudent !== null}
        onOpenChange={(open) => {
          if (!open) setEditingStudent(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit student</DialogTitle>
            <DialogDescription>
              Update the details for{" "}
              {editingStudent ? editingStudent.full_name : "this student"}.
            </DialogDescription>
          </DialogHeader>
          {editInitialValues && (
            <StudentForm
              student={editInitialValues}
              onSubmit={handleUpdateStudent}
              onCancel={() => setEditingStudent(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}