import Link from "next/link";
import { Button } from "@/components/dashboard/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/dashboard/ui/card";
import { releaseFeatureFlags } from "@/lib/featureFlags";

const methods = "/student/practice/math-methods";

export default function MathMethodsPracticeHub() {
  const topicAvailable = releaseFeatureFlags.subjectMathMethodsEnabled &&
    releaseFeatureFlags.mathMethodsTopicPracticeEnabled;
  const exam1Available = releaseFeatureFlags.subjectMathMethodsEnabled &&
    releaseFeatureFlags.mathMethodsExam1Enabled;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Link href="/student/practice" className="inline-flex min-h-11 items-center text-sm font-medium underline">
          All practice subjects
        </Link>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">VCE Mathematical Methods</h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Topic practice</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {topicAvailable ? (
            <>
              <p className="text-muted-foreground">Choose a study area and find questions for one topic.</p>
              <Button asChild className="min-h-11">
                <Link href={`${methods}/topic`}>Choose a topic</Link>
              </Button>
            </>
          ) : <p className="text-muted-foreground">Topic practice is currently unavailable.</p>}
        </CardContent>
      </Card>

      <section aria-labelledby="exam-options" className="space-y-3">
        <h2 id="exam-options" className="text-lg font-semibold">Examinations</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Examination 1</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {exam1Available ? "No CAS. Timed Exam 1 is unavailable." : "Exam 1 practice is unavailable."}
              </p>
              <Button asChild variant="outline" className="min-h-11">
                <Link href={`${methods}/exam-1`}>{exam1Available ? "Exam 1 practice" : "Exam 1 availability"}</Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Examination 2</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">Exam 2 practice is unavailable.</p>
              <Button asChild variant="outline" className="min-h-11">
                <Link href={`${methods}/exam-2`}>Exam 2 availability</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
