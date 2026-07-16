"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { formatDateTime } from "@/lib/format-date";
import type { QuizQuestion } from "@/lib/quiz-types";

type Attempt = {
  id: string;
  score: number;
  total: number;
  created_at: string;
};

type QuizResult = {
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
};

type QuizTakerProps = {
  noteId: string;
  noteTitle: string;
  initialAttempts: Attempt[];
};

export function QuizTaker({
  noteId,
  noteTitle,
  initialAttempts,
}: QuizTakerProps) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [quizId, setQuizId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [score, setScore] = useState<number | null>(null);
  const [total, setTotal] = useState<number | null>(null);
  const [results, setResults] = useState<QuizResult[] | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>(initialAttempts);

  async function handleGenerate() {
    setGenerating(true);
    setResults(null);
    setScore(null);
    setTotal(null);

    try {
      const res = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ noteId }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(t("toast.failedQuizGen"), {
          description: data.error ?? "Please try again.",
        });
        return;
      }

      const nextQuestions = data.questions as QuizQuestion[];
      setQuizId(data.quizId);
      setQuestions(nextQuestions);
      setAnswers(Array(nextQuestions.length).fill(""));
      toast.success(t("quiz.ready"));
    } catch {
      toast.error(t("toast.failedQuizGen"));
    } finally {
      setGenerating(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!quizId) return;

    if (answers.some((a) => !a)) {
      toast.error(t("toast.answerAll"));
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId, answers }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(t("toast.failedQuizSubmit"), {
          description: data.error ?? "Please try again.",
        });
        return;
      }

      setScore(data.score);
      setTotal(data.total);
      setResults(data.results);

      setAttempts((prev) => [
        {
          id: `local-${Date.now()}`,
          score: data.score,
          total: data.total,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      toast.success(t("quiz.submitted"), {
        description: `${t("quiz.score")}: ${data.score} / ${data.total}`,
      });
      router.refresh();
    } catch {
      toast.error(t("toast.failedQuizSubmit"));
    } finally {
      setSubmitting(false);
    }
  }

  function selectAnswer(questionIndex: number, option: string) {
    setAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = option;
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {t("quiz.title")}: {noteTitle}
          </CardTitle>
          <CardDescription>{t("quiz.desc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {questions.length === 0 && !generating && !results && (
            <div className="flex flex-col items-center rounded-xl border border-dashed px-6 py-10 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <BrainCircuit className="h-6 w-6" />
              </div>
              <p className="text-sm text-muted-foreground">{t("quiz.empty")}</p>
            </div>
          )}

          <Button onClick={handleGenerate} disabled={generating} className="min-h-11 w-full sm:w-auto">
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("quiz.generating")}
              </>
            ) : questions.length > 0 || attempts.length > 0 ? (
              t("quiz.generateNew")
            ) : (
              t("quiz.generate")
            )}
          </Button>

          {questions.length > 0 && !results && (
            <form onSubmit={handleSubmit} className="space-y-6 pt-2">
              {questions.map((question, qIndex) => (
                <div
                  key={`${quizId}-${qIndex}`}
                  className="space-y-3 rounded-lg border p-4"
                >
                  <p className="font-medium">
                    {qIndex + 1}. {question.question}
                  </p>
                  <div className="space-y-2">
                    {question.options.map((option) => {
                      const id = `q${qIndex}-${option}`;
                      return (
                        <Label
                          key={id}
                          htmlFor={id}
                          className={cn(
                            "flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-3 font-normal transition-colors hover:bg-accent focus-within:ring-2 focus-within:ring-ring",
                            answers[qIndex] === option &&
                              "border-primary bg-primary/10"
                          )}
                        >
                          <input
                            id={id}
                            type="radio"
                            name={`question-${qIndex}`}
                            value={option}
                            checked={answers[qIndex] === option}
                            onChange={() => selectAnswer(qIndex, option)}
                            className="accent-primary"
                          />
                          <span>{option}</span>
                        </Label>
                      );
                    })}
                  </div>
                </div>
              ))}
              <Button type="submit" className="min-h-11 w-full" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t("quiz.submitting")}
                  </>
                ) : (
                  t("quiz.submit")
                )}
              </Button>
            </form>
          )}

          {results && score !== null && total !== null && (
            <div className="space-y-4 pt-2">
              <div className="rounded-lg border border-primary/30 bg-primary/10 px-4 py-3">
                <p className="text-lg font-semibold">
                  {t("quiz.score")}: {score} / {total}
                </p>
              </div>
              <div className="space-y-3">
                {results.map((result, index) => (
                  <div
                    key={`result-${index}`}
                    className={cn(
                      "rounded-lg border px-4 py-3 text-sm",
                      result.isCorrect
                        ? "border-emerald-500/30 bg-emerald-500/10"
                        : "border-destructive/30 bg-destructive/10"
                    )}
                  >
                    <p className="font-medium">
                      {index + 1}. {result.question}
                    </p>
                    <p className="mt-1">
                      {t("quiz.yourAnswer")}:{" "}
                      <span className="font-medium">
                        {result.userAnswer || "(blank)"}
                      </span>
                    </p>
                    {!result.isCorrect && (
                      <p className="mt-1 text-destructive">
                        {t("quiz.correctAnswer")}:{" "}
                        <span className="font-medium">
                          {result.correctAnswer}
                        </span>
                      </p>
                    )}
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setResults(null);
                  setScore(null);
                  setTotal(null);
                  setQuestions([]);
                  setQuizId(null);
                  setAnswers([]);
                }}
              >
                {t("quiz.takeAnother")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("quiz.pastAttempts")}</CardTitle>
          <CardDescription>{t("quiz.pastDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          {attempts.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t("quiz.noAttempts")}
            </p>
          ) : (
            <ul className="space-y-2">
              {attempts.map((attempt) => (
                <li
                  key={attempt.id}
                  className="flex items-center justify-between rounded-md border px-3 py-2 text-sm transition-colors hover:bg-accent/40"
                >
                  <span className="font-medium">
                    {attempt.score} / {attempt.total}
                  </span>
                  <span className="text-muted-foreground">
                    {formatDateTime(attempt.created_at, locale)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
