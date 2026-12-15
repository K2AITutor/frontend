import type { Metadata } from "next";
import PracticeSubjectsClient from "./PracticeSubjectsClient";

export const metadata: Metadata = {
  title: "Practice Dashboard - VCE AI Tutor",
};

export default function PracticeDashboardPage() {
  return (
    <div className="px-4 py-5 sm:p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Practice</h1>
          <p className="text-muted-foreground">
            Choose a VCE subject to start practising.
          </p>
        </div>

        <PracticeSubjectsClient />
      </div>
    </div>
  );
}
