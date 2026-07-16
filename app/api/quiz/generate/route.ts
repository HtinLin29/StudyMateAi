import { NextResponse } from "next/server";
import { generateText } from "@/lib/gemini";
import type { QuizQuestion } from "@/lib/quiz-types";
import { createClient } from "@/lib/supabase/server";

function extractJsonText(text: string): string {
  const stripped = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const arrayStart = stripped.indexOf("[");
  const arrayEnd = stripped.lastIndexOf("]");
  if (arrayStart !== -1 && arrayEnd > arrayStart) {
    return stripped.slice(arrayStart, arrayEnd + 1);
  }

  const objectStart = stripped.indexOf("{");
  const objectEnd = stripped.lastIndexOf("}");
  if (objectStart !== -1 && objectEnd > objectStart) {
    return stripped.slice(objectStart, objectEnd + 1);
  }

  return stripped;
}

function letterToIndex(value: string): number | null {
  const letter = value.trim().toUpperCase();
  if (/^[A-D]$/.test(letter)) {
    return letter.charCodeAt(0) - 65;
  }
  return null;
}

function normalizeQuestion(raw: unknown): QuizQuestion | null {
  if (!raw || typeof raw !== "object") return null;

  const item = raw as Record<string, unknown>;
  const question = String(
    item.question ?? item.prompt ?? item.text ?? ""
  ).trim();

  const rawOptions = item.options ?? item.choices ?? item.answers;
  if (!question || !Array.isArray(rawOptions)) return null;

  const options = rawOptions
    .map((opt) => {
      if (typeof opt === "string") return opt.trim();
      if (opt && typeof opt === "object") {
        const o = opt as Record<string, unknown>;
        return String(o.text ?? o.label ?? o.value ?? "").trim();
      }
      return String(opt ?? "").trim();
    })
    .filter(Boolean)
    .slice(0, 4);

  if (options.length < 2) return null;

  while (options.length < 4) {
    options.push(`Option ${String.fromCharCode(65 + options.length)}`);
  }

  const rawCorrect =
    item.correct_answer ??
    item.correctAnswer ??
    item.answer ??
    item.correct ??
    item.correct_option;

  let correctAnswer = "";

  if (typeof rawCorrect === "number") {
    correctAnswer = options[rawCorrect] ?? "";
  } else if (typeof rawCorrect === "string") {
    const trimmed = rawCorrect.trim();
    if (options.includes(trimmed)) {
      correctAnswer = trimmed;
    } else {
      const idx = letterToIndex(trimmed);
      if (idx !== null && options[idx]) {
        correctAnswer = options[idx];
      } else {
        // Match "A) text" or "A. text" style answers against option text
        const withoutLetter = trimmed.replace(/^[A-D][).:\-\s]+/i, "").trim();
        const found = options.find(
          (opt) =>
            opt === withoutLetter ||
            opt.toLowerCase() === withoutLetter.toLowerCase()
        );
        correctAnswer = found ?? "";
      }
    }
  }

  if (!correctAnswer || !options.includes(correctAnswer)) {
    correctAnswer = options[0];
  }

  return {
    question,
    options,
    correct_answer: correctAnswer,
  };
}

function normalizeQuestions(parsed: unknown): QuizQuestion[] | null {
  let list: unknown[] | null = null;

  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    const nested =
      obj.questions ?? obj.quiz ?? obj.items ?? obj.data ?? obj.result;
    if (Array.isArray(nested)) {
      list = nested;
    }
  }

  if (!list) return null;

  const normalized = list
    .map(normalizeQuestion)
    .filter((q): q is QuizQuestion => q !== null)
    .slice(0, 5);

  return normalized.length === 5 ? normalized : null;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const noteId = body?.noteId as string | undefined;

    if (!noteId) {
      return NextResponse.json({ error: "noteId is required." }, { status: 400 });
    }

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { data: note, error: noteError } = await supabase
      .from("notes")
      .select("id, content, title")
      .eq("id", noteId)
      .eq("user_id", user.id)
      .single();

    if (noteError || !note) {
      return NextResponse.json(
        { error: "Note not found or access denied." },
        { status: 404 }
      );
    }

    if (!note.content?.trim()) {
      return NextResponse.json(
        { error: "Note is empty. Add some content before generating a quiz." },
        { status: 400 }
      );
    }

    const prompt = `Based on the study note below, generate exactly 5 multiple-choice questions.

Return ONLY a JSON array with exactly 5 objects.
Each object must use these keys:
- "question": string
- "options": array of exactly 4 answer strings
- "correct_answer": the exact text of one option from "options"

Example:
[
  {
    "question": "What is ...?",
    "options": ["First answer", "Second answer", "Third answer", "Fourth answer"],
    "correct_answer": "First answer"
  }
]

Rules:
- Exactly 5 questions
- Exactly 4 options per question
- correct_answer must exactly equal one of the option strings
- Base every question only on the note content
- Do not include markdown or commentary

Note title: ${note.title}

Note content:
"""
${note.content}
"""`;

    const raw = await generateText(prompt, { jsonMode: true });
    const cleaned = extractJsonText(raw);

    let questions: QuizQuestion[];
    try {
      const parsed = JSON.parse(cleaned);
      const normalized = normalizeQuestions(parsed);
      if (!normalized) {
        return NextResponse.json(
          {
            error:
              "Gemini returned JSON in an unexpected format. Please try generating again.",
          },
          { status: 502 }
        );
      }
      questions = normalized;
    } catch {
      return NextResponse.json(
        {
          error:
            "Failed to parse quiz JSON from Gemini. Please try generating again.",
        },
        { status: 502 }
      );
    }

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert({
        note_id: noteId,
        user_id: user.id,
        questions,
      })
      .select("id, questions")
      .single();

    if (quizError || !quiz) {
      return NextResponse.json(
        { error: quizError?.message ?? "Failed to save quiz." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      quizId: quiz.id,
      questions: quiz.questions,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to generate quiz.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
