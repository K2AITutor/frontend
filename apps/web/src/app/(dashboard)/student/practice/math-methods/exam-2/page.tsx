import Exam2Briefing from "./_components/Exam2Briefing";
import { ExamUnavailable } from "../_components/ExamUnavailable";
import { releaseFeatureFlags } from "@/lib/featureFlags";

export default function Exam2BriefingPage() {
  return releaseFeatureFlags.subjectMathMethodsEnabled && releaseFeatureFlags.mathMethodsExam2Enabled
    ? <Exam2Briefing />
    : <ExamUnavailable exam={2} />;
}
