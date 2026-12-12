import { useState, type FormEvent } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, Loader2, Search, SearchX, TriangleAlert } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/verify")({
  component: VerifyPage,
});

interface VerifiedStudent {
  student_id: string;
  full_name: string;
  course: string;
  semester: string | number;
  batch: string;
  admission_date: string;
  status: string;
  program?: string | null;
  branch?: string | null;
  session?: string | null;
  passing_year?: number | null;
}

type SearchState =
  | { type: "idle" }
  | { type: "loading" }
  | { type: "found"; student: VerifiedStudent }
  | { type: "not_found"; studentId: string }
  | { type: "error"; message: string };

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

function getStatusVariant(status: string): BadgeVariant {
  switch (status.toLowerCase()) {
    case "active":
      return "default";
    case "inactive":
      return "secondary";
    case "graduated":
      return "outline";
    case "suspended":
      return "destructive";
    default:
      return "secondary";
  }
}

function formatStatus(status: string): string {
  if (!status) return "Unknown";
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
}

function formatDate(value: string): string {
  if (!value) return "-";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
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

interface DetailRowProps {
  label: string;
  children: React.ReactNode;
}

function DetailRow({ label, children }: DetailRowProps) {
  return (
    <div className="flex flex-col gap-1 border-b py-3 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium sm:text-right">{children}</dd>
    </div>
  );
}

function VerifyPage() {
  const [studentId, setStudentId] = useState<string>("");
  const [state, setState] = useState<SearchState>({ type: "idle" });

  const isLoading = state.type === "loading";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = studentId.trim();
    if (!query) {
      setState({ type: "error", message: "Enter a student ID to verify." });
      return;
    }

    setState({ type: "loading" });

    try {
      // Only the fields shown on this page are requested.
      const { data, error } = await supabase
        .from("students")
        .select(
          "student_id, full_name, course, semester, batch, admission_date, status, program, branch, session, passing_year"
        )
        .eq("student_id", query)
        .limit(1);

      if (error) throw error;

      const row = data && data.length > 0 ? data[0] : null;

      if (!row) {
        setState({ type: "not_found", studentId: query });
        return;
      }

      setState({
        type: "found",
        student: row as unknown as VerifiedStudent,
      });
    } catch (error) {
      setState({ type: "error", message: getErrorMessage(error) });
    }
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-6 px-4 py-10">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Student Verification
          </h1>
          <p className="text-sm text-muted-foreground">
            Enter a student ID to confirm enrollment details.
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="student-id">Student ID</Label>
                <div className="flex gap-2">
                  <Input
                    id="student-id"
                    value={studentId}
                    onChange={(event) => setStudentId(event.target.value)}
                    placeholder="e.g. STU-2024-001"
                    autoComplete="off"
                    autoFocus
                    disabled={isLoading}
                  />
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="mr-2 h-4 w-4" />
                    )}
                    Verify
                  </Button>
                </div>
              </div>
            </form>

            <div className="mt-6 flex flex-col items-center gap-3 border-t pt-6 text-center">
              <p className="text-sm text-muted-foreground">
                Are you an administrator?
              </p>
              <Button asChild variant="outline">
                <Link to="/login">Admin Login</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {state.type === "found" && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-primary">
                <BadgeCheck className="h-5 w-5" />
                <CardTitle className="text-lg">Student found</CardTitle>
              </div>
              <CardDescription>
                This student is registered in our records.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <dl>
                <DetailRow label="Student Name">
                  {state.student.full_name}
                </DetailRow>
                <DetailRow label="Student ID">
                  {state.student.student_id}
                </DetailRow>
                <DetailRow label="Course">{state.student.course}</DetailRow>
                <DetailRow label="Program">
                  {state.student.program || "-"}
                </DetailRow>
                <DetailRow label="Branch">
                  {state.student.branch || "-"}
                </DetailRow>
                <DetailRow label="Semester">{state.student.semester}</DetailRow>
                <DetailRow label="Batch">{state.student.batch}</DetailRow>
                <DetailRow label="Session">
                  {state.student.session || "-"}
                </DetailRow>
                <DetailRow label="Admission Date">
                  {formatDate(state.student.admission_date)}
                </DetailRow>
                <DetailRow label="Passing Year">
                  {state.student.passing_year ?? "-"}
                </DetailRow>
                <DetailRow label="Status">
                  <Badge variant={getStatusVariant(state.student.status)}>
                    {formatStatus(state.student.status)}
                  </Badge>
                </DetailRow>
              </dl>
            </CardContent>
          </Card>
        )}

        {state.type === "not_found" && (
          <Card role="status">
            <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
              <SearchX className="h-8 w-8 text-muted-foreground" />
              <p className="text-base font-medium">Student not found</p>
              <p className="text-sm text-muted-foreground">
                No record matches "{state.studentId}". Check the ID and try
                again.
              </p>
            </CardContent>
          </Card>
        )}

        {state.type === "error" && (
          <Card role="alert">
            <CardContent className="flex flex-col items-center gap-2 py-8 text-center">
              <TriangleAlert className="h-8 w-8 text-destructive" />
              <p className="text-base font-medium">Verification failed</p>
              <p className="text-sm text-muted-foreground">{state.message}</p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}