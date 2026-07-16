import { NextResponse } from "next/server";
import type { QuizQuestion } from "@/lib/quiz-types";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const quizId = body?.quizId as string | undefined;
    const answers = body?.answers as string[] | undefined;

    if (!quizId || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: "quizId and answers array are required." },
        { status: 400 }
      );
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("id, questions")
      .eq("id", quizId)
      .eq("user_id", user.id)
      .single();

    if (quizError || !quiz) {
      return NextResponse.json(
        { error: "Quiz not found or access denied." },
        { status: 404 }
      );
    }

    const questions = quiz.questions as QuizQuestion[];

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "Quiz has no questions." },
        { status: 400 }
      );
    }

    if (answers.length !== questions.length) {
      return NextResponse.json(
        {
          error: `Expected ${questions.length} answers, received ${answers.length}.`,
        },
        { status: 400 }
      );
    }

    const results = questions.map((question, index) => {
      const userAnswer = answers[index] ?? "";
      const correctAnswer = question.correct_answer;
      return {
        question: question.question,
        userAnswer,
        correctAnswer,
        isCorrect: userAnswer === correctAnswer,
      };
    });

    const score = results.filter((r) => r.isCorrect).length;
    const total = questions.length;

    const { error: attemptError } = await supabase.from("quiz_attempts").insert({
      quiz_id: quizId,
      user_id: user.id,
      score,
      total,
    });

    if (attemptError) {
      return NextResponse.json(
        { error: `Failed to save attempt: ${attemptError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ score, total, results });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to submit quiz.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
