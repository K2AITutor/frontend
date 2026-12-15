"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/dashboard/ui/button";

export default function TopicPracticeError({ reset }: { reset: () => void }) {
  const router = useRouter();
  const [retrying, startTransition] = useTransition();

  return (
    <section className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <h1 className="text-2xl font-bold">Topic practice unavailable</h1>
      <p role="alert" className="text-muted-foreground">The topic list or session could not be loaded.</p>
      <div className="flex flex-wrap gap-3">
        <Button
          className="min-h-11"
          disabled={retrying}
          onClick={() => startTransition(() => {
            router.refresh();
            reset();
          })}
        >
          {retrying ? "Reloading…" : "Retry topic practice"}
        </Button>
        <Button asChild variant="outline" className="min-h-11">
          <Link href="/student/practice/math-methods">Back to Mathematical Methods</Link>
        </Button>
      </div>
    </section>
  );
}
