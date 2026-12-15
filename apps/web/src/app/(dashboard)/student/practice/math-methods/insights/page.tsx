import Link from "next/link";
import { Button } from "@/components/dashboard/ui/button";

export default function MathMethodsInsightsPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-4 p-4 sm:p-6">
      <h1 className="text-2xl font-bold tracking-tight">Exam insights unavailable</h1>
      <p className="text-muted-foreground">Open My submissions to review results saved to your account.</p>
      <div className="flex flex-wrap gap-3">
        <Button asChild className="min-h-11">
          <Link href="/student/submissions">My submissions</Link>
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/student/practice/math-methods/weak-area">Practice weak areas</Link>
        </Button>
      </div>
    </section>
  );
}
