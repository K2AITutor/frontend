import Exam1Briefing from "./_components/Exam1Briefing";
import { ExamUnavailable } from "../_components/ExamUnavailable";
import { releaseFeatureFlags } from "@/lib/featureFlags";

export default function Exam1BriefingPage() {
  return releaseFeatureFlags.subjectMathMethodsEnabled && releaseFeatureFlags.mathMethodsExam1Enabled
    ? <Exam1Briefing />
    : <ExamUnavailable exam={1} />;
}
