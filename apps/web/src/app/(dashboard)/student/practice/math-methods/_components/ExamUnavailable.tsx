import Link from "next/link";
import { Button } from "@/components/dashboard/ui/button";

export function ExamUnavailable({ exam, timed = false }: { exam: 1 | 2; timed?: boolean }) {
  const message = exam === 2
    ? "Exam 2 practice is still being validated and is not enabled for this release."
    : timed
      ? "Timed Exam 1 is unavailable in this release."
      : "Exam 1 practice is not enabled for this release.";

  return (
    <section aria-labelledby="exam-unavailable-heading" className="mx-auto max-w-3xl p-4 sm:p-6">
      <div className="space-y-4 rounded-xl border bg-card p-5 text-card-foreground sm:p-8">
        <p className="text-sm font-medium text-muted-foreground">VCE Mathematical Methods</p>
        <h1 id="exam-unavailable-heading" className="text-2xl font-bold tracking-tight">
          Examination {exam} unavailable
        </h1>
        <p className="max-w-prose text-muted-foreground">{message}</p>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/student/practice/math-methods">Back to Mathematical Methods</Link>
        </Button>
      </div>
    </section>
  );
}
