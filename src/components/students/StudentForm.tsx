import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const STUDENT_STATUSES = [
  "active",
  "inactive",
  "graduated",
  "suspended",
] as const;

export const studentFormSchema = z.object({
  student_id: z
    .string()
    .trim()
    .min(1, "Student ID is required")
    .max(50, "Student ID must be 50 characters or fewer"),
  full_name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(150, "Full name must be 150 characters or fewer"),
  course: z
    .string()
    .trim()
    .min(1, "Course is required")
    .max(100, "Course must be 100 characters or fewer"),
  semester: z
    .string()
    .trim()
    .min(1, "Semester is required")
    .max(20, "Semester must be 20 characters or fewer"),
  batch: z
    .string()
    .trim()
    .min(1, "Batch is required")
    .max(50, "Batch must be 50 characters or fewer"),
  admission_date: z.string().min(1, "Admission date is required"),
  status: z.enum(STUDENT_STATUSES, {
    message: "Select a status",
  }),
  program: z.string().trim().max(100, "Program must be 100 characters or fewer"),
  branch: z.string().trim().max(100, "Branch must be 100 characters or fewer"),
  session: z.string().trim().max(20, "Session must be 20 characters or fewer"),
  passing_year: z
    .string()
    .trim()
    .regex(/^(\d{4})?$/, "Enter a 4-digit year")
    .refine(
      (value) =>
        value === "" || (Number(value) >= 1900 && Number(value) <= 2100),
      "Year must be between 1900 and 2100"
    ),
});

export type StudentFormValues = z.infer<typeof studentFormSchema>;

export interface StudentFormProps {
  /** Pass a student to edit. Leave undefined to add a new student. */
  student?: Partial<StudentFormValues> | null;
  /** Called with validated values. Return a promise so the form can show a loading state. */
  onSubmit: (values: StudentFormValues) => Promise<void> | void;
  /** Optional cancel handler. When provided, a Cancel button is shown. */
  onCancel?: () => void;
  /** External loading flag, in addition to the form's own submitting state. */
  isLoading?: boolean;
}

const emptyValues: StudentFormValues = {
  student_id: "",
  full_name: "",
  course: "",
  semester: "",
  batch: "",
  admission_date: "",
  status: "active",
  program: "",
  branch: "",
  session: "",
  passing_year: "",
};

function toFormValues(
  student?: Partial<StudentFormValues> | null
): StudentFormValues {
  if (!student) return emptyValues;

  const rawStatus = (student.status ?? "active").toString().toLowerCase();
  const status = (STUDENT_STATUSES as readonly string[]).includes(rawStatus)
    ? (rawStatus as StudentFormValues["status"])
    : "active";

  return {
    student_id: student.student_id ?? "",
    full_name: student.full_name ?? "",
    course: student.course ?? "",
    semester:
      student.semester !== undefined && student.semester !== null
        ? String(student.semester)
        : "",
    batch: student.batch ?? "",
    // The date input needs YYYY-MM-DD, so trim any timestamp suffix.
    admission_date: student.admission_date
      ? String(student.admission_date).slice(0, 10)
      : "",
    status,
    program: student.program ?? "",
    branch: student.branch ?? "",
    session: student.session ?? "",
    // The database stores a number, but the input works with text.
    passing_year:
      student.passing_year !== undefined && student.passing_year !== null
        ? String(student.passing_year)
        : "",
  };
}

function formatStatus(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export default function StudentForm({
  student,
  onSubmit,
  onCancel,
  isLoading = false,
}: StudentFormProps) {
  const isEditing = Boolean(student);

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: toFormValues(student),
  });

  // Reset the form whenever a different student is selected for editing,
  // or when editing is cancelled and the form goes back to "add" mode.
  useEffect(() => {
    form.reset(toFormValues(student));
  }, [student, form]);

  const isBusy = isLoading || form.formState.isSubmitting;

  async function handleSubmit(values: StudentFormValues) {
    try {
      await onSubmit(values);
      if (!isEditing) {
        form.reset(emptyValues);
      }
    } catch (error) {
      // The parent is responsible for showing the error message.
      // Keep the entered values so the person can fix them and retry.
      console.error("StudentForm submit failed:", error);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-6"
        noValidate
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <FormField
            control={form.control}
            name="student_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Student ID</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. STU-2024-001"
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="full_name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Full name</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Aarav Sharma"
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="course"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. B.Tech Computer Science"
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="semester"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Semester</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. 3"
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="batch"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Batch</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. 2024-2028"
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="admission_date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Admission date</FormLabel>
                <FormControl>
                  <Input type="date" disabled={isBusy} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isBusy}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {STUDENT_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {formatStatus(status)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="program"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Program</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. B.Tech"
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="branch"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Branch</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Computer Science"
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="session"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Session</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. 2024-25"
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="passing_year"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Passing Year</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. 2028"
                    inputMode="numeric"
                    maxLength={4}
                    autoComplete="off"
                    disabled={isBusy}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isBusy}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isBusy}>
            {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isEditing ? "Save changes" : "Add Student"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
