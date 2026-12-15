import Exam2Review from "../_components/Exam2Review";
import { ExamUnavailable } from "../../_components/ExamUnavailable";
import { releaseFeatureFlags } from "@/lib/featureFlags";

export default function Exam2ReviewPage() {
  return releaseFeatureFlags.subjectMathMethodsEnabled && releaseFeatureFlags.mathMethodsExam2Enabled
    ? <Exam2Review />
    : <ExamUnavailable exam={2} />;
}
