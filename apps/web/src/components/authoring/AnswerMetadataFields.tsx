import { useId } from "react";
import type { AnswerMetadata } from "@aitutor/shared";
import { Input } from "@/components/dashboard/ui/input";
import { isCollectionKind } from "@/lib/mathAnswerInput";
import { Label } from "@/components/dashboard/ui/label";

type MetadataForm = { kind: "" | AnswerMetadata["kind"]; variables: string; domain: string; tolerance: string };

export function metadataForm(metadata?: AnswerMetadata | null): MetadataForm {
  return {
    kind: metadata?.kind ?? "",
    variables: metadata?.variables.join(", ") ?? "",
    tolerance: metadata?.tolerance?.toString() ?? "",
    domain: metadata?.domain ? JSON.stringify(metadata.domain) : "",
  };
}

export function allowsAnswerMetadata(answerType: string) {
  return ["EXPRESSION", "INTERVAL"].includes(answerType.trim().toUpperCase());
}

export function authoredMetadata(form: MetadataForm, answerType: string): AnswerMetadata | undefined {
  if (!form.kind || !allowsAnswerMetadata(answerType)) return undefined;
  if (answerType.trim().toUpperCase() === "INTERVAL" && form.kind !== "interval") {
    throw new Error("Select Interval or use existing marking settings.");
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
  const tolerance = form.kind === "set_list" && form.tolerance.trim() ? Number(form.tolerance) : undefined;
  if (tolerance !== undefined && (!Number.isFinite(tolerance) || tolerance < 0)) {
    throw new Error("Enter a nonnegative absolute tolerance.");
  }
  return {
    version: 1,
    kind: form.kind,
    variables,
    ...(domain === undefined ? {} : { domain }),
    ...(tolerance === undefined ? {} : { tolerance }),
  };
}

export function AnswerMetadataFields({
  value,
  answerType,
  onChange,
}: {
  value: MetadataForm;
  answerType: string;
  onChange: (value: MetadataForm) => void;
}) {
  const id = useId();
  const intervalOnly = answerType.trim().toUpperCase() === "INTERVAL";
  const collection = isCollectionKind(value.kind);
  return (
    <fieldset className="space-y-3 sm:col-span-2">
      <div className="space-y-2">
        <Label htmlFor={id}>Expected answer form</Label>
        <select
          id={id}
          className="block h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={value.kind}
          onChange={(event) => onChange({
            ...value,
            kind: event.target.value as MetadataForm["kind"],
            domain: isCollectionKind(event.target.value) ? "" : value.domain,
            tolerance: event.target.value === "set_list" ? value.tolerance : "",
          })}
        >
          <option value="">Use existing marking settings</option>
          <option value="interval">Interval or interval union</option>
          {!intervalOnly && (
            <>
              <option value="set_list">Unordered solution set</option>
              <option value="expression">Expression</option>
              <option value="equation">Equation</option>
            </>
          )}
        </select>
      </div>
      {value.kind && (
        <>
          <div className="space-y-2">
            <Label htmlFor={id + "-variables"}>
              {collection ? "Case-sensitive variable (optional)" : "Case-sensitive variables"}
            </Label>
            <Input
              id={id + "-variables"}
              value={value.variables}
              placeholder={collection ? "X" : "X, y"}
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
    </fieldset>
  );
}
