import { Suspense } from "react";
import { PilotHistory } from "@/components/practice/pilot/PilotHistory";
import { StudentDashboard } from "./StudentDashboard";

export default function StudentDashboardPage() {
  return (
    <StudentDashboard practiceProgress={
      <Suspense>
        <PilotHistory summaryOnly retryHref="/student" />
      </Suspense>
    } />
  );
}
