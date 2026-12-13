import { useId } from "react";
import type { AnswerMetadata } from "@aitutor/shared";
import { Input } from "@/components/dashboard/ui/input";
import { Label } from "@/components/dashboard/ui/label";

type MetadataForm = { kind: "" | AnswerMetadata["kind"]; variables: string; domain: string };

export function metadataForm(metadata?: AnswerMetadata | null): MetadataForm {
  return {
    kind: metadata?.kind ?? "",
    variables: metadata?.variables.join(", ") ?? "",
    domain: metadata?.domain ? JSON.stringify(metadata.domain) : "",
  };
}

export function authoredMetadata(form: MetadataForm): AnswerMetadata | undefined {
  if (!form.kind) return undefined;
  const variables = form.variables.split(",").map((name) => name.trim()).filter(Boolean);
  let domain: AnswerMetadata["domain"];
  if (form.domain.trim()) {
    try {
      domain = JSON.parse(form.domain);
    } catch {
      throw new Error("Enter valid JSON for the permitted domain.");
    }
  }
  return { version: 1, kind: form.kind, variables, ...(domain === undefined ? {} : { domain }) };
}

export function AnswerMetadataFields({
  value,
  onChange,
}: {
  value: MetadataForm;
  onChange: (value: MetadataForm) => void;
}) {
  const id = useId();
  return (
    <fieldset className="space-y-3 sm:col-span-2">
      <div className="space-y-2">
        <Label htmlFor={id}>Expected answer form</Label>
        <select
          id={id}
          className="block h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={value.kind}
          onChange={(event) => onChange({ ...value, kind: event.target.value as MetadataForm["kind"] })}
        >
          <option value="">Use existing marking settings</option>
          <option value="expression">Expression</option>
          <option value="equation">Equation</option>
        </select>
      </div>
      {value.kind && (
        <>
          <div className="space-y-2">
            <Label htmlFor={id + "-variables"}>Case-sensitive variables</Label>
            <Input
              id={id + "-variables"}
              value={value.variables}
              placeholder="X, y"
              onChange={(event) => onChange({ ...value, variables: event.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={id + "-domain"}>Permitted real domain (optional JSON)</Label>
            <Input
              id={id + "-domain"}
              value={value.domain}
              placeholder={'{"X":{"exclude":[0]}}'}
              onChange={(event) => onChange({ ...value, domain: event.target.value })}
            />
          </div>
        </>
      )}
    </fieldset>
  );
}
