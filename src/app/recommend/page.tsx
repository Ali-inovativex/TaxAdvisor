"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Answers, RecommendationResult } from "@/lib/types";
import { isQuestionRequired, visibleQuestions } from "@/lib/recommendation";
import { QuestionStep } from "@/components/wizard/QuestionStep";
import { RecommendationResultView } from "@/components/wizard/RecommendationResult";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

/** Versioned key so the saved shape can be invalidated later if it changes. */
const STORAGE_KEY = "taxadvisor:wizard:v1";

export default function RecommendPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);

  // Tracks whether we've restored from localStorage, so the save effect doesn't
  // overwrite stored progress with the initial empty state before hydration.
  const hydrated = useRef(false);

  // Restore any in-progress wizard state on mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as {
          step?: number;
          answers?: Answers;
          result?: RecommendationResult | null;
        };
        if (saved.answers && typeof saved.answers === "object") setAnswers(saved.answers);
        if (typeof saved.step === "number") setStep(saved.step);
        if (saved.result) setResult(saved.result);
      }
    } catch {
      // Corrupt/unavailable storage — start fresh.
    }
    hydrated.current = true;
  }, []);

  // Persist wizard state whenever it changes (after the initial restore).
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, answers, result }));
    } catch {
      // Ignore quota / serialization errors.
    }
  }, [step, answers, result]);

  // Visible questions depend on answers (conditional steps), so recompute them.
  const questions = useMemo(() => visibleQuestions(answers), [answers]);

  const isResultStep = result !== null;
  const safeStep = Math.min(step, questions.length - 1);
  const currentQuestion = questions[safeStep];

  function updateAnswer(questionId: string, values: string[]) {
    setAnswers((prev) => ({ ...prev, [questionId]: values }));
    setError(null);
  }

  function validateCurrentStep(): boolean {
    if (!currentQuestion) return true;
    if (!isQuestionRequired(currentQuestion, answers)) return true;
    const selected = answers[currentQuestion.id] ?? [];
    if (selected.length === 0) {
      setError("Please select an option before continuing.");
      return false;
    }
    return true;
  }

  function handleNext() {
    if (!validateCurrentStep()) return;

    if (safeStep >= questions.length - 1) {
      submitAnswers();
      return;
    }
    setStep(safeStep + 1);
  }

  function handleBack() {
    setError(null);
    setStep(Math.max(0, safeStep - 1));
  }

  async function submitAnswers() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.details?.join(" ") ?? data.error ?? "Something went wrong.");
        return;
      }

      setResult(data);
    } catch {
      setError("Failed to get recommendation. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleRestart() {
    setStep(0);
    setAnswers({});
    setResult(null);
    setError(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }

  const isLastStep = safeStep >= questions.length - 1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900">Find Your Product</h1>
        <p className="mt-2 text-lg text-slate-600">
          Answer a few questions and we&apos;ll recommend the best tax software for you.
        </p>
      </div>

      {!isResultStep && (
        <div className="mb-8">
          <ProgressBar current={safeStep + 1} total={questions.length} />
        </div>
      )}

      <Card>
        {isResultStep && result ? (
          <RecommendationResultView result={result} onRestart={handleRestart} />
        ) : currentQuestion ? (
          <>
            <p className="mb-6 text-sm font-medium text-brand-600">{currentQuestion.title}</p>
            <QuestionStep
              question={currentQuestion}
              selected={answers[currentQuestion.id] ?? []}
              onChange={(values) => updateAnswer(currentQuestion.id, values)}
              error={error ?? undefined}
            />

            <div className="mt-8 flex justify-between">
              <Button variant="outline" onClick={handleBack} disabled={safeStep === 0}>
                Back
              </Button>
              <Button onClick={handleNext} disabled={loading}>
                {loading ? "Analysing…" : isLastStep ? "Get Recommendation" : "Next"}
              </Button>
            </div>
          </>
        ) : null}
      </Card>
    </div>
  );
}
