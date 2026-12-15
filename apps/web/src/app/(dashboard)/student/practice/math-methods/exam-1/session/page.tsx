import Exam1Session from "../_components/Exam1Session";
import { ExamUnavailable } from "../../_components/ExamUnavailable";
import { releaseFeatureFlags } from "@/lib/featureFlags";

export default async function Exam1SessionPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[]; examKey?: string | string[] }>;
}) {
  if (!(releaseFeatureFlags.subjectMathMethodsEnabled && releaseFeatureFlags.mathMethodsExam1Enabled)) {
    return <ExamUnavailable exam={1} />;
  }

  const { mode, examKey } = await searchParams;
  if ([mode].flat().includes("exam")) {
    return <ExamUnavailable exam={1} timed />;
  }

  if (examKey !== undefined && (typeof examKey !== "string" || !/^VCE_MM_EXAM1_\d{4}$/.test(examKey))) {
    return <ExamUnavailable exam={1} />;
  }

  return <Exam1Session />;
}
