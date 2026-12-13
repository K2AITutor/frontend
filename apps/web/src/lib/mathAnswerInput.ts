import type { AnswerMetadata } from "@aitutor/shared";

export const ANSWER_INPUT_NORMALIZER_VERSION = "ANSWER_INPUT_NORMALIZER_V2";

export type AnswerInputWarningSeverity = "info" | "warning" | "blocking";

export type AnswerInputWarning = {
  code: string;
  severity: AnswerInputWarningSeverity;
  message: string;
  suggestion?: string;
};

export type NormalizedAnswerInput = {
  rawAnswer: string;
  answerMetadata?: AnswerMetadata;
  parsedKind?: "equation" | "expression";
  normalizedAnswer: string;
  displayAnswer: string;
  warnings: AnswerInputWarning[];
  isAmbiguous: boolean;
  canMarkSafely: boolean;
  normalizerVersion: string;
};

export type AnswerInputKind = "numeric" | "equation" | "expression" | "interval" | "coordinate" | "set_list" | "multiple_choice" | "working";

const FUNCTION_NAMES = ["sin", "cos", "tan", "log", "ln", "sqrt", "abs"];
const NAMED_CONSTANTS = ["pi", "e"];
const KNOWN_WORDS = [...FUNCTION_NAMES, ...NAMED_CONSTANTS, "infinity", "inf"];

export function classifyAnswerInputKind(
  answerType?: string | null,
  answerMetadata?: AnswerMetadata | null
): AnswerInputKind {
  if (isCollectionKind(answerMetadata?.kind)) return answerMetadata.kind;
  if (answerMetadata?.kind === "equation") return "equation";
  if (answerMetadata?.kind === "antiderivative") return "expression";
  if (answerMetadata?.kind === "expression") return answerMetadata.precision ? "numeric" : "expression";
  const upperAnswerType = String(answerType ?? "").toUpperCase();
  if (upperAnswerType.includes("MULTIPLE_CHOICE") || upperAnswerType.includes("MCQ")) return "multiple_choice";
  if (["WORKING", "PROOF", "GRAPH", "EXPLANATION", "TEXT", "MANUAL"].some((type) => upperAnswerType.includes(type))) {
    return "working";
  }
  if (upperAnswerType.includes("INTERVAL") || upperAnswerType.includes("INEQUALITY")) return "interval";
  if (upperAnswerType.includes("COORDINATE") || upperAnswerType.includes("POINT")) return "coordinate";
  if (upperAnswerType === "EQUATION") return "equation";
  if (upperAnswerType.includes("SET") || upperAnswerType.includes("LIST")) return "set_list";
  if (upperAnswerType.includes("NUMERIC") || upperAnswerType.includes("NUMBER")) return "numeric";
  return "expression";
}

export function isCollectionKind(kind: unknown): kind is "interval" | "set_list" {
  return kind === "interval" || kind === "set_list";
}

function hasBalancedDelimiters(value: string) {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };

  for (const char of value) {
    if (char === "(" || char === "[" || char === "{") stack.push(char);
    if (char === ")" || char === "]" || char === "}") {
      if (stack.pop() !== pairs[char]) return false;
    }
  }

  return stack.length === 0;
}

function hasBalancedDelimitersForAnswerKind(value: string, answerKind: AnswerInputKind) {
  if (answerKind !== "interval") return hasBalancedDelimiters(value);
  const innerValue = /^[\[\(].*[\]\)]$/.test(value) ? value.slice(1, -1) : value;
  return hasBalancedDelimiters(innerValue);
}

function normalizeText(value: string) {
  return value
    .trim()
    .replace(/\u2212/g, "-")
    .replace(/[≤⩽]/g, "<=")
    .replace(/[≥⩾]/g, ">=")
    .replace(/π/g, "pi")
    .replace(/√\s*\(/g, "sqrt(")
    .replace(/\*\*/g, "^")
    .replace(/[–—]/g, "-")
    .replace(/×|·/g, "*")
    .replace(/＝/g, "=")
    .replace(/\s+/g, "")
    .replace(/(?:sqrt|sin|cos|tan|log|ln)(?=\()/gi, (name) => name.toLowerCase());
}

function insertSafeImplicitMultiplication(value: string) {
  const tokens: Array<{
    text: string;
    kind: "number" | "variable" | "constant" | "function" | "operator" | "left" | "right" | "comma";
  }> = [];
  const functionNames = [...FUNCTION_NAMES].sort((a, b) => b.length - a.length);
  let index = 0;

  while (index < value.length) {
    const char = value[index];

    if (/\d|\./.test(char)) {
      let end = index + 1;
      while (end < value.length && /[\d.]/.test(value[end])) end += 1;
      tokens.push({ text: value.slice(index, end), kind: "number" });
      index = end;
      continue;
    }

    const fn = functionNames.find((name) => value.slice(index, index + name.length).toLowerCase() === name && value[index + name.length] === "(");
    if (fn) {
      tokens.push({ text: fn, kind: "function" });
      index += fn.length;
      continue;
    }

    if (value.startsWith("pi", index)) {
      tokens.push({ text: "pi", kind: "constant" });
      index += 2;
      continue;
    }

    if (value.startsWith("infinity", index)) {
      tokens.push({ text: "infinity", kind: "constant" });
      index += "infinity".length;
      continue;
    }

    if (value.startsWith("inf", index)) {
      tokens.push({ text: "inf", kind: "constant" });
      index += 3;
      continue;
    }

    if (char === "e") {
      tokens.push({ text: char, kind: "constant" });
      index += 1;
      continue;
    }

    if (/[a-z]/i.test(char)) {
      tokens.push({ text: char, kind: "variable" });
      index += 1;
      continue;
    }

    if (char === "(" || char === "[") tokens.push({ text: char, kind: "left" });
    else if (char === ")" || char === "]") tokens.push({ text: char, kind: "right" });
    else if (char === ",") tokens.push({ text: char, kind: "comma" });
    else tokens.push({ text: char, kind: "operator" });
    index += 1;
  }

  return tokens.reduce((result, token, tokenIndex) => {
    const previous = tokens[tokenIndex - 1];
    const previousCanEndFactor =
      previous && ["number", "variable", "constant", "right"].includes(previous.kind);
    const currentCanStartFactor = ["variable", "constant", "function", "left"].includes(token.kind);

    return `${result}${previousCanEndFactor && currentCanStartFactor ? "*" : ""}${token.text}`;
  }, "");
}

function pushWarningOnce(warnings: AnswerInputWarning[], warning: AnswerInputWarning) {
  if (warnings.some((item) => item.code === warning.code)) return;
  warnings.push(warning);
}

function isKnownFunctionAt(value: string, index: number) {
  return FUNCTION_NAMES.some((fn) => value.slice(index, index + fn.length) === fn);
}

function functionNameEndsAt(value: string, index: number) {
  return FUNCTION_NAMES.some((fn) => value.slice(index - fn.length + 1, index + 1) === fn);
}

function isKnownConstantAt(value: string, index: number) {
  return NAMED_CONSTANTS.some((constant) => value.slice(index, index + constant.length) === constant);
}

function alphaRunAround(value: string, index: number) {
  let start = index;
  let end = index;
  while (start > 0 && /[a-z]/.test(value[start - 1])) start -= 1;
  while (end < value.length - 1 && /[a-z]/.test(value[end + 1])) end += 1;
  return value.slice(start, end + 1);
}

function isKnownAlphaRun(value: string, index: number) {
  const run = alphaRunAround(value, index);
  return KNOWN_WORDS.includes(run);
}

function findImplicitMultiplicationWarnings(normalizedAnswer: string): AnswerInputWarning[] {
  const warnings: AnswerInputWarning[] = [];

  for (let index = 0; index < normalizedAnswer.length - 1; index += 1) {
    const current = normalizedAnswer[index];
    const next = normalizedAnswer[index + 1];

    if (/\d/.test(current) && /[a-z]/.test(next)) {
      pushWarningOnce(warnings, {
        code: "MISSING_MULTIPLICATION_AFTER_NUMBER",
        severity: "blocking",
        message: "This looks like missing multiplication, such as 2x.",
        suggestion: "Use 2*x so the marker does not read it as one token.",
      });
      continue;
    }

    if (current === ")" && (next === "(" || /[a-z0-9]/.test(next))) {
      pushWarningOnce(warnings, {
        code: "MISSING_MULTIPLICATION_AFTER_BRACKET",
        severity: "blocking",
        message: "This looks like multiplication after a bracket, but the * is missing.",
        suggestion: "Use (x+1)*(x-1) or 3*(x+1).",
      });
      continue;
    }

    if ((/[a-z0-9]/.test(current) && next === "(") && !functionNameEndsAt(normalizedAnswer, index)) {
      pushWarningOnce(warnings, {
        code: "MISSING_MULTIPLICATION_BEFORE_BRACKET",
        severity: "blocking",
        message: "This looks like multiplication before a bracket, but the * is missing.",
        suggestion: "Use x*(x+1), not x(x+1).",
      });
      continue;
    }

    if (/[a-z]/.test(current) && /[a-z]/.test(next)) {
      if (isKnownAlphaRun(normalizedAnswer, index)) continue;
      if (isKnownFunctionAt(normalizedAnswer, index) || isKnownFunctionAt(normalizedAnswer, index + 1)) {
        continue;
      }
      if (isKnownConstantAt(normalizedAnswer, index) || isKnownConstantAt(normalizedAnswer, index + 1)) {
        continue;
      }
      pushWarningOnce(warnings, {
        code: "ADJACENT_SYMBOLS_NEED_OPERATOR",
        severity: "blocking",
        message: "Letters written together are ambiguous.",
        suggestion: "Use * between multiplied symbols, such as x*y or x*sin(x).",
      });
    }
  }

  return warnings;
}

function hasAmbiguousIntervalShape(normalizedAnswer: string) {
  if (!normalizedAnswer) return false;
  if (/^[\[\(].*[\]\)]$/.test(normalizedAnswer)) return false;
  if (/^[a-z][<>]=?-?[\w.]+$/i.test(normalizedAnswer)) return false;
  if (/^-?[\w.]+[<>]=?[a-z]$/i.test(normalizedAnswer)) return false;
  if (/^-?[\w.]+[<>]=?[a-z][<>]=?-?[\w.]+$/i.test(normalizedAnswer)) return false;

  return normalizedAnswer.includes(",") || /[<>]/.test(normalizedAnswer);
}

function looksLikeInterval(normalizedAnswer: string) {
  if (!normalizedAnswer) return false;
  if (/^[\[\(].*[\]\)]$/.test(normalizedAnswer)) return true;
  if (/^[a-z][<>]=?-?[\w.]+$/i.test(normalizedAnswer)) return true;
  if (/^-?[\w.]+[<>]=?[a-z]$/i.test(normalizedAnswer)) return true;
  if (/^-?[\w.]+[<>]=?[a-z][<>]=?-?[\w.]+$/i.test(normalizedAnswer)) return true;
  return false;
}

function hasOnlyNumericSymbols(normalizedAnswer: string) {
  const withoutKnownWords = KNOWN_WORDS.reduce(
    (value, word) => value.replace(new RegExp(`\\b${word}\\b`, "g"), ""),
    normalizedAnswer
  );
  return !/[a-z]/i.test(withoutKnownWords);
}

function hasNumericWrapperShape(normalizedAnswer: string) {
  return /^[\[{].*[\]}]$/.test(normalizedAnswer) || /^-?[^,]+,-?[^,]+$/.test(normalizedAnswer);
}

function looksLikeCoordinate(normalizedAnswer: string) {
  if (!/^\(.*\)$/.test(normalizedAnswer)) return false;
  const inner = normalizedAnswer.slice(1, -1);
  let depth = 0;
  let topLevelCommas = 0;

  for (const char of inner) {
    if (char === "(" || char === "[" || char === "{") depth += 1;
    else if (char === ")" || char === "]" || char === "}") depth -= 1;
    else if (char === "," && depth === 0) topLevelCommas += 1;
    if (depth < 0) return false;
  }

  return depth === 0 && topLevelCommas === 1;
}

function looksLikeSetOrList(normalizedAnswer: string) {
  if (/^\{[^{}]+\}$/.test(normalizedAnswer)) return true;
  if (/^\([^()]+,[^()]+\)$/.test(normalizedAnswer)) return false;
  return normalizedAnswer.includes(",");
}

function addAnswerTypeWarnings(
  warnings: AnswerInputWarning[],
  normalizedAnswer: string,
  answerKind: AnswerInputKind
) {
  if (!normalizedAnswer) return;

  if (answerKind === "working") return;

  if (answerKind === "numeric" && !hasOnlyNumericSymbols(normalizedAnswer)) {
    pushWarningOnce(warnings, {
      code: "NUMERIC_ANSWER_HAS_VARIABLE",
      severity: "blocking",
      message: "This question expects a number, not an expression with variables.",
      suggestion: "Enter a numeric value such as 3/2, sqrt(2), or pi/4.",
    });
  }

  if (answerKind === "numeric" && hasNumericWrapperShape(normalizedAnswer)) {
    pushWarningOnce(warnings, {
      code: "NUMERIC_ANSWER_EXPECTS_SINGLE_VALUE",
      severity: "blocking",
      message: "This question expects one number, not a coordinate, set, or interval.",
      suggestion: "Enter a single value such as 3/2, sqrt(2), or pi/4.",
    });
  }

  if (answerKind === "interval" && !looksLikeInterval(normalizedAnswer)) {
    pushWarningOnce(warnings, {
      code: "INTERVAL_FORMAT_REQUIRED",
      severity: "blocking",
      message: "This question expects an interval or inequality.",
      suggestion: "Use notation like [0,1), (1, infinity), or x<=2.",
    });
  }

  if (answerKind === "coordinate" && !looksLikeCoordinate(normalizedAnswer)) {
    pushWarningOnce(warnings, {
      code: "COORDINATE_FORMAT_REQUIRED",
      severity: "blocking",
      message: "Coordinate answers need one ordered pair.",
      suggestion: "Use the format (x,y), for example (2,3).",
    });
  }

  if (answerKind === "set_list" && !looksLikeSetOrList(normalizedAnswer)) {
    pushWarningOnce(warnings, {
      code: "SET_LIST_FORMAT_REQUIRED",
      severity: "blocking",
      message: "This answer expects a set or list of values.",
      suggestion: "Separate values with commas, for example -1,2,5 or {-1,2,5}.",
    });
  }
}

export function normalizeAnswerInput(
  rawAnswer: string,
  answerType?: string | null,
  answerMetadata?: AnswerMetadata | null
): NormalizedAnswerInput {
  const raw = String(rawAnswer ?? "");
  const warnings: AnswerInputWarning[] = [];
  if (answerMetadata && isCollectionKind(answerMetadata.kind)) {
    const answer = raw.trim();
    if (!answer) {
      warnings.push({
        code: "EMPTY_NORMALIZED_ANSWER",
        severity: "blocking",
        message: "Enter an answer before submitting.",
      });
    }
    return {
      rawAnswer: raw,
      answerMetadata,
      normalizedAnswer: answer,
      displayAnswer: answer,
      warnings,
      isAmbiguous: !answer,
      canMarkSafely: Boolean(answer),
      normalizerVersion: ANSWER_INPUT_NORMALIZER_VERSION,
    };
  }
  const antiderivative = answerMetadata?.kind === "antiderivative";
  const hasPrecision = answerMetadata?.kind === "expression" && answerMetadata.precision !== undefined;
  const answerKind = classifyAnswerInputKind(answerType, answerMetadata);
  const source = antiderivative
    ? raw.replace(/\\?(ln|log)\s*\|([^|]+)\|/gi, "$1(abs($2))").replace(/\|([^|]+)\|/g, "abs($1)")
    : raw;
  const typedAnswer = answerKind === "working" ? raw.trim() : answerKind === "multiple_choice" ? raw.trim().toUpperCase() : normalizeText(source);
  const normalizedAnswer = answerKind === "working" || answerKind === "multiple_choice"
    ? typedAnswer : insertSafeImplicitMultiplication(typedAnswer);

  const parsedKind = (answerKind === "expression" || answerKind === "equation" || hasPrecision) && typedAnswer
    ? normalizedAnswer.includes("=") ? "equation" : "expression"
    : undefined;

  if (parsedKind === "equation") {
    const sides = normalizedAnswer.split("=");
    if (sides.length !== 2 || sides.some((side) => !side || /[<>!,]/.test(side) || !hasBalancedDelimiters(side))) {
      warnings.push({ code: "EQUATION_SYNTAX", severity: "blocking", message: "Enter one equation with an expression on each side." });
    }
  }
  const expectedKind = hasPrecision || answerMetadata?.kind === "antiderivative" ? "expression" : answerMetadata?.kind ?? (answerKind === "equation" ? "equation" : undefined);
  if (expectedKind && parsedKind && expectedKind !== parsedKind) {
    warnings.push({
      code: "ANSWER_KIND_MISMATCH",
      severity: "blocking",
      message: expectedKind === "equation"
        ? "Enter an equation with both sides."
        : "Enter an expression without an equals sign.",
    });
  }

  if (!typedAnswer) {
    warnings.push({
      code: "EMPTY_NORMALIZED_ANSWER",
      severity: "blocking",
      message: "Enter an answer before submitting.",
    });
  }

  if (answerKind !== "working" && answerKind !== "multiple_choice" && !hasBalancedDelimitersForAnswerKind(typedAnswer, answerKind)) {
    warnings.push({
      code: "UNBALANCED_BRACKETS",
      severity: "blocking",
      message: "Brackets are not balanced.",
      suggestion: "Check that every (, [, or { has a matching closing bracket.",
    });
  }

  if (answerKind !== "working" && answerKind !== "multiple_choice" && /\b[a-z]\d+\b/i.test(typedAnswer)) {
    warnings.push({
      code: "AMBIGUOUS_IMPLICIT_POWER",
      severity: "blocking",
      message: "This looks ambiguous, such as x2.",
      suggestion: "Use x^2 for powers, or 2*x for multiplication.",
    });
  }

  if (answerKind !== "working" && answerKind !== "multiple_choice" && typedAnswer && normalizedAnswer !== typedAnswer) {
    warnings.push({
      code: "SAFE_IMPLICIT_MULTIPLICATION_NORMALIZED",
      severity: "info",
      message: "Multiplication signs were added before marking.",
      suggestion: `Your typed answer will be checked as ${normalizedAnswer}. You can also type * yourself, such as 2*x*cos(x).`,
    });
  }

  if (answerKind !== "working") {
    warnings.push(...findImplicitMultiplicationWarnings(normalizedAnswer));
  }

  if (answerKind !== "working" && answerKind !== "multiple_choice" && /\d+\/\d+(?:[a-z]|\()/i.test(typedAnswer)) {
    warnings.push({
      code: "AMBIGUOUS_FRACTION_MULTIPLICATION",
      severity: "blocking",
      message: "Fractions next to variables or brackets can be read in more than one way.",
      suggestion: "Use brackets, for example (1/2)*x or 1/(2*x).",
    });
  }

  if (answerKind !== "working") {
    for (const fn of FUNCTION_NAMES) {
      const missingBrackets = new RegExp(`\\b${fn}[a-z0-9]`, "i");
      if (missingBrackets.test(typedAnswer) && !new RegExp(`\\b${fn}\\(`, "i").test(typedAnswer)) {
        warnings.push({
          code: "FUNCTION_ARGUMENT_NEEDS_BRACKETS",
          severity: "blocking",
          message: `${fn} needs brackets around its input.`,
          suggestion: `Use ${fn}(x), not ${fn}x.`,
        });
        break;
      }
    }
  }

  if (answerKind === "multiple_choice" && typedAnswer && !/^[A-D]$/.test(typedAnswer)) {
    warnings.push({
      code: "MULTIPLE_CHOICE_OPTION_REQUIRED",
      severity: "blocking",
      message: "Choose one option from A to D.",
      suggestion: "Select A, B, C, or D.",
    });
  }

  if (answerKind === "interval" && hasAmbiguousIntervalShape(normalizedAnswer)) {
    warnings.push({
      code: "INTERVAL_AMBIGUOUS_NOTATION",
      severity: "blocking",
      message: "This interval or inequality answer is ambiguous.",
      suggestion: "Use notation like [0,1), (1, infinity), or x<=2.",
    });
  }

  addAnswerTypeWarnings(warnings, normalizedAnswer, answerKind);

  const isAmbiguous = warnings.some((warning) => warning.severity === "blocking");

  return {
    rawAnswer: raw,
    ...(answerMetadata ? { answerMetadata } : {}),
    ...(parsedKind ? { parsedKind } : {}),
    normalizedAnswer,
    displayAnswer: normalizedAnswer,
    warnings,
    isAmbiguous,
    canMarkSafely: !isAmbiguous,
    normalizerVersion: ANSWER_INPUT_NORMALIZER_VERSION,
  };
}
