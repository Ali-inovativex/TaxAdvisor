import type { Question } from "@/lib/types";
import { cn } from "@/lib/utils";

type QuestionStepProps = {
  question: Question;
  selected: string[];
  onChange: (values: string[]) => void;
  error?: string;
};

export function QuestionStep({ question, selected, onChange, error }: QuestionStepProps) {
  function toggle(value: string) {
    if (question.type === "single" || question.type === "boolean") {
      onChange([value]);
      return;
    }

    // multiple
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value));
      return;
    }

    const option = question.options.find((o) => o.value === value);

    // Selecting an exclusive option (e.g. "None") clears everything else.
    if (option?.exclusive) {
      onChange([value]);
      return;
    }

    // Selecting a normal option clears any exclusive options to avoid contradictions.
    const exclusiveValues = question.options.filter((o) => o.exclusive).map((o) => o.value);
    const next = selected.filter((v) => !exclusiveValues.includes(v));
    onChange([...next, value]);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900">{question.prompt}</h2>
      {question.helpText && (
        <p className="mt-2 text-slate-600">{question.helpText}</p>
      )}

      <div className="mt-6 space-y-3" role={question.type === "single" ? "radiogroup" : "group"}>
        {question.options.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              role={question.type === "single" ? "radio" : "checkbox"}
              aria-checked={isSelected}
              onClick={() => toggle(option.value)}
              className={cn(
                "flex w-full items-start gap-3 rounded-xl border-2 p-4 text-left transition-colors",
                isSelected
                  ? "border-brand-500 bg-brand-50"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
              )}
            >
              <span
                className={cn(
                  "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                  isSelected ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300",
                )}
              >
                {isSelected && (
                  <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 12 12">
                    <path d="M10.28 2.28a.75.75 0 00-1.06-1.06L4.5 6.94 2.78 5.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.06 0l5.25-5.25z" />
                  </svg>
                )}
              </span>
              <div>
                <span className="font-medium text-slate-900">{option.label}</span>
                {option.description && (
                  <p className="mt-0.5 text-sm text-slate-500">{option.description}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
