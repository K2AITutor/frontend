export type AnswerDomainBound = { value: number; inclusive: boolean };

export type AuthoredPrecision =
  | { mode: "exact" }
  | { mode: "absoluteTolerance"; tolerance: number }
  | { mode: "decimalPlaces"; places: number; rounding: "halfAwayFromZero" };

export type AnswerMetadata = {
  version: 1;
  variables: string[];
  domain?: Record<string, { lower?: AnswerDomainBound; upper?: AnswerDomainBound; exclude?: number[] }>;
} & (
  | { kind: "equation" | "interval" }
  | { kind: "set_list"; tolerance?: number }
  | { kind: "expression"; precision?: AuthoredPrecision }
  | { kind: "antiderivative"; arbitraryConstant: { symbol: string; required: boolean } }
);

export type QuestionDraftDTO = {
  id: number;
  subjectCode?: string | null;
  topicCode?: string | null;
  skillCode?: string | null;
  prompt: string;
  questionText?: string | null;
  answerMetadata?: AnswerMetadata | null;
  answerType?: string | null;
  marks?: number | null;
  status: "DRAFT" | "REVIEW" | "ACTIVE" | "ARCHIVED";
  sourceBook?: string | null;
  sourceChapter?: string | null;
  sourceQuestionRef?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateQuestionDraftPayload = {
  subject?: string;
  subjectCode?: string;
  topicCode: string;
  skillCode: string;
  subtopicCode?: string;
  prompt: string;
  questionText?: string;
  answerMetadata?: AnswerMetadata | null;
  answerType?: string;
  marks?: number;
  correctAnswer?: string;
  solutionSteps?: string;
  misconceptions?: string;
  sourceBook?: string;
  sourceChapter?: string;
  sourceSection?: string;
  sourceExercise?: string;
  sourceQuestionRef?: string;
  questionType?: string;
  difficultyLevel?: string;
  examStyleType?: string;
  tags?: string[];
};

export type UpdateQuestionDraftPayload = Partial<CreateQuestionDraftPayload>;
