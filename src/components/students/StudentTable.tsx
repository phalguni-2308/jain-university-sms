import { useState } from "react";
import { Loader2, Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface Student {
  id: string;
  student_id: string;
  name: string;
  course: string;
  semester: string | number;
  batch: string;
  admission_date: string;
  status: string;
  institution_id?: string | null;
  photo_path?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface StudentTableProps {
  students: Student[];
  /** True while the list is loading or refreshing. */
  isLoading?: boolean;
  /** Error message to show instead of the rows. */
  error?: string | null;
  /** True when a search filter is active, so the empty state reads correctly. */
  isFiltered?: boolean;
  /** Called when the Edit button is clicked. */
  onEdit: (student: Student) => void;
  /** Called after the person confirms deletion. Return a promise to show a loading state. */
  onDelete: (student: Student) => Promise<void> | void;
  /** Optional retry handler shown next to the error message. */
  onRetry?: () => void;
}

const COLUMN_COUNT = 8;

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
    month: "short",
    year: "numeric",
  });
}

export default function StudentTable({
  students,
  isLoading = false,
  error = null,
  isFiltered = false,
  onEdit,
  onDelete,
  onRetry,
}: StudentTableProps) {
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete() {
    if (!studentToDelete) return;

    setIsDeleting(true);
    try {
      await onDelete(studentToDelete);
      setStudentToDelete(null);
    } catch (err) {
      // The parent shows the error message. Keep the dialog open so the person can retry.
      console.error("StudentTable delete failed:", err);
    } finally {
      setIsDeleting(false);
    }
  }

  function handleDialogChange(open: boolean) {
    if (!open && !isDeleting) {
      setStudentToDelete(null);
    }
  }

  function renderBody() {
    if (error) {
      return (
        <TableRow>
          <TableCell colSpan={COLUMN_COUNT} className="h-32 text-center">
            <div className="flex flex-col items-center gap-3">
              <p className="text-sm text-destructive">{error}</p>
              {onRetry && (
                <Button variant="outline" size="sm" onClick={onRetry}>
                  Try again
                </Button>
              )}
            </div>
          </TableCell>
        </TableRow>
      );
    }

    if (isLoading && students.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={COLUMN_COUNT} className="h-32 text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading students...
            </div>
          </TableCell>
        </TableRow>
      );
    }

    if (students.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={COLUMN_COUNT} className="h-32 text-center">
            <p className="text-sm text-muted-foreground">
              {isFiltered
                ? "No students match your search. Try a different name, ID or course."
                : "No students yet. Add the first student using the form above."}
            </p>
          </TableCell>
        </TableRow>
      );
    }

    return students.map((student) => (
      <TableRow key={student.id}>
        <TableCell className="font-medium">{student.student_id}</TableCell>
        <TableCell>{student.name}</TableCell>
        <TableCell>{student.course}</TableCell>
        <TableCell>{student.semester}</TableCell>
        <TableCell>{student.batch}</TableCell>
        <TableCell className="whitespace-nowrap">
          {formatDate(student.admission_date)}
        </TableCell>
        <TableCell>
          <Badge variant={getStatusVariant(student.status)}>
            {formatStatus(student.status)}
          </Badge>
        </TableCell>
        <TableCell className="text-right">
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(student)}
              aria-label={`Edit ${student.name}`}
            >
              <Pencil className="mr-1 h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setStudentToDelete(student)}
              aria-label={`Delete ${student.name}`}
            >
              <Trash2 className="mr-1 h-4 w-4" />
              Delete
            </Button>
          </div>
        </TableCell>
      </TableRow>
    ));
  }

  return (
    <>
      <div className="relative rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student ID</TableHead>
              <TableHead>Full Name</TableHead>
              <TableHead>Course</TableHead>
              <TableHead>Semester</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead>Admission Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>{renderBody()}</TableBody>
        </Table>

        {isLoading && students.length > 0 && (
          <div className="absolute right-3 top-3 flex items-center gap-2 rounded-md bg-background/90 px-2 py-1 text-xs text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" />
            Refreshing...
          </div>
        )}
      </div>

      <Dialog
        open={studentToDelete !== null}
        onOpenChange={handleDialogChange}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete student</DialogTitle>
            <DialogDescription>
              {studentToDelete
                ? `This permanently removes ${studentToDelete.name} (${studentToDelete.student_id}). You can't undo this.`
                : "This permanently removes the student. You can't undo this."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setStudentToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete student
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}