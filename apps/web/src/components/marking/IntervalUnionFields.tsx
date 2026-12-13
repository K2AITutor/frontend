const componentSeparator = /(∪|\\cup\b|\b(?:or|union)\b|(?<=[\s\])\d])U(?=\s*(?:[\[(A-Za-z]|[+-]?\d)))/;
const blankInterval = "[,)";

function readInterval(text: string) {
  const match = /^([\[(])([^,]*),([^,]*)([\])])$/.exec(text.trim());
  if (!match) return null;
  const [, start, lower, upper, end] = match;
  return { start, lower, upper, end };
}

const inputClass = "mt-1 w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm text-foreground";
const buttonClass = "rounded-md border border-input px-2 py-1 text-xs font-medium hover:bg-accent";

export function IntervalUnionFields({
  answer,
  onChange,
  disabled,
}: {
  answer: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const segments = (answer.trim() ? answer : blankInterval).split(componentSeparator);
  const intervals = segments.filter((_, index) => index % 2 === 0).map(readInterval);
  if (intervals.some((interval) => !interval)) return null;

  function removeInterval(index: number) {
    const next = [...segments];
    next.splice(index === 0 ? 0 : index * 2 - 1, 2);
    onChange(next.join(""));
  }

  return (
    <fieldset disabled={disabled} className="mt-2 space-y-2 rounded-lg border border-border bg-muted/20 p-3">
      <legend className="px-1 text-xs font-medium text-muted-foreground">Interval builder</legend>
      {intervals.map((interval, index) => {
        if (!interval) return null;
        const number = index + 1;
        const update = (change: Partial<typeof interval>) => {
          const next = { ...interval, ...change };
          const segment = segments[index * 2];
          const leadingSpace = segment.match(/^\s*/)?.[0] ?? "";
          const trailingSpace = segment.match(/\s*$/)?.[0] ?? "";
          const updated = leadingSpace + next.start + next.lower + "," + next.upper + next.end + trailingSpace;
          onChange(segments.map((value, position) => position === index * 2 ? updated : value).join(""));
        };
        return (
          <fieldset key={index} className="space-y-1">
            <legend className="text-xs font-medium text-muted-foreground">Interval {number}</legend>
            <div className="grid grid-cols-2 sm:grid-cols-[minmax(4.5rem,auto)_1fr_1fr_minmax(4.5rem,auto)] gap-2 text-xs text-muted-foreground">
              <label>
                Start
                <select aria-label={`Interval ${number} start`} className={inputClass} value={interval.start} onChange={(event) => update({ start: event.target.value })}>
                  <option value="[">Closed [</option>
                  <option value="(">Open (</option>
                </select>
              </label>
              <label>
                Lower
                <input aria-label={`Interval ${number} lower endpoint`} className={inputClass} value={interval.lower} onChange={(event) => update({ lower: event.target.value })} />
              </label>
              <label>
                Upper
                <input aria-label={`Interval ${number} upper endpoint`} className={inputClass} value={interval.upper} onChange={(event) => update({ upper: event.target.value })} />
              </label>
              <label>
                End
                <select aria-label={`Interval ${number} end`} className={inputClass} value={interval.end} onChange={(event) => update({ end: event.target.value })}>
                  <option value="]">Closed ]</option>
                  <option value=")">Open )</option>
                </select>
              </label>
            </div>
            {intervals.length > 1 && (
              <button type="button" className={buttonClass} aria-label={`Remove interval ${number}`} onClick={() => removeInterval(index)}>
                Remove
              </button>
            )}
          </fieldset>
        );
      })}
      <button type="button" className={buttonClass} onClick={() => onChange(`${segments.join("")} ∪ ${blankInterval}`)}>
        Add interval
      </button>
    </fieldset>
  );
}
