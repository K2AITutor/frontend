import { useId } from "react";
import type { AnswerMetadata, AuthoredPrecision } from "@aitutor/shared";
import { Input } from "@/components/dashboard/ui/input";
import { isCollectionKind } from "@/lib/mathAnswerInput";
import { Label } from "@/components/dashboard/ui/label";

type MetadataForm = {
  kind: "" | AnswerMetadata["kind"] | "precision";
  variables: string;
  domain: string;
  tolerance: string;
  constantSymbol: string;
  constantRequired: boolean;
  precisionMode: AuthoredPrecision["mode"];
  precisionValue: string;
};

export function metadataForm(metadata?: AnswerMetadata | null): MetadataForm {
  const precision = metadata?.kind === "expression" ? metadata.precision : undefined;
  const constant = metadata?.kind === "antiderivative" ? metadata.arbitraryConstant : undefined;
  return {
    kind: precision ? "precision" : metadata?.kind ?? "",
    variables: metadata?.variables.join(", ") ?? "",
    tolerance: metadata?.kind === "set_list" ? metadata.tolerance?.toString() ?? "" : "",
    domain: metadata?.domain ? JSON.stringify(metadata.domain) : "",
    constantSymbol: constant?.symbol ?? "C",
    constantRequired: constant?.required ?? true,
    precisionMode: precision?.mode ?? "exact",
    precisionValue: precision?.mode === "absoluteTolerance" ? String(precision.tolerance)
      : precision?.mode === "decimalPlaces" ? String(precision.places) : "",
  };
}

export function allowsAnswerMetadata(answerType: string) {
  return ["EXPRESSION", "INTERVAL", "NUMERIC"].includes(answerType.trim().toUpperCase());
}

export function authoredMetadata(form: MetadataForm, answerType: string): AnswerMetadata | undefined {
  const type = answerType.trim().toUpperCase();
  if (!form.kind || !allowsAnswerMetadata(type)) return undefined;
  if (type === "INTERVAL" && form.kind !== "interval") {
    throw new Error("Select Interval or use existing marking settings.");
  }
  if (type === "NUMERIC" && form.kind !== "precision") return undefined;
  if (form.kind === "precision") {
    const envelope = { version: 1 as const, kind: "expression" as const, variables: [] };
    if (form.precisionMode === "exact") return { ...envelope, precision: { mode: "exact" } };
    const value = Number(form.precisionValue);
    if (!form.precisionValue.trim() || !Number.isFinite(value) || value < 0) {
      throw new Error("Enter a nonnegative precision value.");
    }
    if (form.precisionMode === "absoluteTolerance") {
      return { ...envelope, precision: { mode: form.precisionMode, tolerance: value } };
    }
    if (!Number.isInteger(value) || value > 15) throw new Error("Enter a decimal place count from 0 to 15.");
    return { ...envelope, precision: { mode: form.precisionMode, places: value, rounding: "halfAwayFromZero" } };
  }
  const variables = form.variables.split(",").map((name) => name.trim()).filter(Boolean);
  let domain: AnswerMetadata["domain"];
  if (!isCollectionKind(form.kind) && form.domain.trim()) {
    try {
      domain = JSON.parse(form.domain);
    } catch {
      throw new Error("Enter valid JSON for the permitted domain.");
    }
  }
  const envelope = { version: 1 as const, variables, ...(domain === undefined ? {} : { domain }) };
  if (form.kind === "antiderivative") {
    const symbol = form.constantSymbol.trim();
    if (variables.length !== 1 || !/^[a-z]$/i.test(symbol) || symbol === "e" || symbol === "i" || variables.includes(symbol)) {
      throw new Error("Enter one integration variable and a distinct arbitrary constant.");
    }
    return { ...envelope, kind: form.kind, arbitraryConstant: { symbol, required: form.constantRequired } };
  }
  if (form.kind === "set_list" && form.tolerance.trim()) {
    const tolerance = Number(form.tolerance);
    if (!Number.isFinite(tolerance) || tolerance < 0) {
      throw new Error("Enter a nonnegative absolute tolerance.");
    }
    return { ...envelope, kind: form.kind, tolerance };
  }
  return { ...envelope, kind: form.kind };
}

export function AnswerMetadataFields({
  answerType,
  value,
  onChange,
}: {
  answerType: string;
  value: MetadataForm;
  onChange: (value: MetadataForm) => void;
}) {
  const id = useId();
  const type = answerType.trim().toUpperCase();
  const expression = type === "EXPRESSION";
  const intervalOnly = type === "INTERVAL";
  const kind = expression || (intervalOnly && value.kind === "interval") ||
    (type === "NUMERIC" && value.kind === "precision") ? value.kind : "";
  const collection = isCollectionKind(kind);
  return (
    <fieldset className="space-y-3 sm:col-span-2">
      <div className="space-y-2">
        <Label htmlFor={id}>Expected answer form</Label>
        <select
          id={id}
          className="block h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={kind}
          onChange={(event) => onChange({
            ...value,
            kind: event.target.value as MetadataForm["kind"],
            domain: isCollectionKind(event.target.value) ? "" : value.domain,
            tolerance: event.target.value === "set_list" ? value.tolerance : "",
          })}
        >
          <option value="">Use existing marking settings</option>
          {(expression || intervalOnly) && <option value="interval">Interval or interval union</option>}
          {expression && (
            <>
              <option value="set_list">Unordered solution set</option>
              <option value="expression">Expression</option>
              <option value="equation">Equation</option>
              <option value="antiderivative">Antiderivative</option>
            </>
          )}
          {!intervalOnly && <option value="precision">Numeric value with authored precision</option>}
        </select>
      </div>
      {kind && kind !== "precision" && (
        <>
          <div className="space-y-2">
            <Label htmlFor={id + "-variables"}>
              {kind === "antiderivative" ? "Integration variable (case-sensitive)"
                : collection ? "Case-sensitive variable (optional)" : "Case-sensitive variables"}
            </Label>
            <Input
              id={id + "-variables"}
              value={value.variables}
              placeholder={(collection || kind === "antiderivative") ? "X" : "X, y"}
              onChange={(event) => onChange({ ...value, variables: event.target.value })}
            />
          </div>
          {!collection && (
            <div className="space-y-2">
              <Label htmlFor={id + "-domain"}>Permitted real domain (optional JSON)</Label>
              <Input
                id={id + "-domain"}
                value={value.domain}
                placeholder={'{"X":{"exclude":[0]}}'}
                onChange={(event) => onChange({ ...value, domain: event.target.value })}
              />
            </div>
          )}
          {value.kind === "set_list" && (
            <div className="space-y-2">
              <Label htmlFor={id + "-tolerance"}>Absolute tolerance per member (optional)</Label>
              <Input
                id={id + "-tolerance"}
                type="number"
                min="0"
                step="any"
                value={value.tolerance}
                placeholder="Exact comparison"
                onChange={(event) => onChange({ ...value, tolerance: event.target.value })}
              />
            </div>
          )}
        </>
      )}
      {kind === "antiderivative" && (
        <div className="space-y-2">
          <Label htmlFor={id + "-constant"}>Arbitrary constant symbol</Label>
          <Input
            id={id + "-constant"}
            value={value.constantSymbol}
            onChange={(event) => onChange({ ...value, constantSymbol: event.target.value })}
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={value.constantRequired}
              onChange={(event) => onChange({ ...value, constantRequired: event.target.checked })}
            />
            Require the full antiderivative family
          </label>
        </div>
      )}
      {kind === "precision" && (
        <div className="space-y-2">
          <Label htmlFor={id + "-precision"}>Precision rule</Label>
          <select
            id={id + "-precision"}
            className="block h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={value.precisionMode}
            onChange={(event) => onChange({
              ...value, precisionMode: event.target.value as AuthoredPrecision["mode"], precisionValue: "",
            })}
          >
            <option value="exact">Exact value</option>
            <option value="absoluteTolerance">Absolute tolerance</option>
            <option value="decimalPlaces">Decimal places</option>
          </select>
          {value.precisionMode !== "exact" && (
            <>
              <Label htmlFor={id + "-precision-value"}>
                {value.precisionMode === "decimalPlaces" ? "Required decimal places" : "Maximum absolute difference"}
              </Label>
              <Input
                id={id + "-precision-value"}
                type="number"
                min={0}
                step={value.precisionMode === "decimalPlaces" ? 1 : "any"}
                value={value.precisionValue}
                onChange={(event) => onChange({ ...value, precisionValue: event.target.value })}
              />
            </>
          )}
        </div>
      )}
    </fieldset>
  );
}
