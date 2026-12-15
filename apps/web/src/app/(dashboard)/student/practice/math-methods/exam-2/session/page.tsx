import Exam2Session from "../_components/Exam2Session";
import { ExamUnavailable } from "../../_components/ExamUnavailable";
import { releaseFeatureFlags } from "@/lib/featureFlags";

export default function Exam2SessionPage() {
  return releaseFeatureFlags.subjectMathMethodsEnabled && releaseFeatureFlags.mathMethodsExam2Enabled
    ? <Exam2Session />
    : <ExamUnavailable exam={2} />;
}
