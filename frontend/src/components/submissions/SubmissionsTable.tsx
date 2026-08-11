import { FileCheck2 } from "lucide-react";
import { TableContainer, Th, Td, Tr } from "@/components/ui/Table";
import { SubmissionStatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/States";
import { formatDateTime } from "@/lib/format";
import type { SubmissionDto } from "@/lib/api/types";

export function SubmissionsTable({
  submissions,
  maximumMarks,
  onReview,
}: {
  submissions: SubmissionDto[];
  maximumMarks?: number;
  /** When provided, an Actions column with a "Review" button is shown (Teacher use only). */
  onReview?: (submission: SubmissionDto) => void;
}) {
  if (submissions.length === 0) {
    return (
      <EmptyState
        icon={FileCheck2}
        title="No submissions found."
        description="No student has submitted to this assignment yet."
      />
    );
  }

  return (
    <TableContainer>
      <thead>
        <tr>
          <Th>Student</Th>
          <Th>Submitted</Th>
          <Th>Status</Th>
          <Th>Marks</Th>
          <Th>Feedback</Th>
          {onReview && <Th className="text-right">Actions</Th>}
        </tr>
      </thead>
      <tbody>
        {submissions.map((submission) => (
          <Tr key={submission.id}>
            <Td className="font-medium text-zinc-900">{submission.studentName}</Td>
            <Td className="text-zinc-500">{formatDateTime(submission.submittedAt)}</Td>
            <Td>
              <SubmissionStatusBadge status={submission.status} />
            </Td>
            <Td>{submission.marks === null ? "—" : `${submission.marks}${maximumMarks ? ` / ${maximumMarks}` : ""}`}</Td>
            <Td className="max-w-xs truncate text-zinc-500">{submission.feedback || "—"}</Td>
            {onReview && (
              <Td>
                <div className="flex justify-end">
                  <Button variant="secondary" size="sm" onClick={() => onReview(submission)}>
                    Review
                  </Button>
                </div>
              </Td>
            )}
          </Tr>
        ))}
      </tbody>
    </TableContainer>
  );
}
