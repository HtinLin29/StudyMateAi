import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { QuizTaker } from "@/components/quiz-taker";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const supabase = createClient();
  const { data: note } = await supabase
    .from("notes")
    .select("title")
    .eq("id", params.id)
    .single();

  return {
    title: note ? `Quiz — ${note.title}` : "Quiz",
  };
}

export default async function QuizPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const { data: note } = await supabase
    .from("notes")
    .select("id, title, subject_id, subjects(id, name)")
    .eq("id", params.id)
    .single();

  if (!note) {
    notFound();
  }

  const subjectRelation = note.subjects as
    | { id: string; name: string }
    | { id: string; name: string }[]
    | null;
  const subject = Array.isArray(subjectRelation)
    ? subjectRelation[0]
    : subjectRelation;

  const { data: quizzes } = await supabase
    .from("quizzes")
    .select("id")
    .eq("note_id", note.id);

  const quizIds = (quizzes ?? []).map((q) => q.id);

  let attempts: {
    id: string;
    score: number;
    total: number;
    created_at: string;
  }[] = [];

  if (quizIds.length > 0) {
    const { data: attemptRows } = await supabase
      .from("quiz_attempts")
      .select("id, score, total, created_at")
      .in("quiz_id", quizIds)
      .order("created_at", { ascending: false });

    attempts = attemptRows ?? [];
  }

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6 md:p-8">
      <Breadcrumbs
        className="mb-4 overflow-x-auto"
        items={[
          { label: "Dashboard", href: "/dashboard" },
          {
            label: subject?.name ?? "Subject",
            href: subject ? `/subject/${subject.id}` : undefined,
          },
          { label: note.title, href: `/note/${note.id}` },
          { label: "Quiz" },
        ]}
      />

      <Button asChild variant="ghost" size="sm" className="mb-6 min-h-11 sm:min-h-9">
        <Link href={`/note/${note.id}`}>
          <ArrowLeft className="h-4 w-4" />
          Back to note
        </Link>
      </Button>

      <QuizTaker
        noteId={note.id}
        noteTitle={note.title}
        initialAttempts={attempts}
      />
    </div>
  );
}
