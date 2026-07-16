import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { NoteEditor } from "@/components/note-editor";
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
    title: note?.title ?? "Note",
  };
}

export default async function NotePage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const { data: note } = await supabase
    .from("notes")
    .select("id, title, content, subject_id, subjects(id, name)")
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

  const { data: messages } = await supabase
    .from("chat_messages")
    .select("id, role, content")
    .eq("note_id", params.id)
    .order("created_at", { ascending: true });

  const { count: quizCount } = await supabase
    .from("quizzes")
    .select("id", { count: "exact", head: true })
    .eq("note_id", params.id);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b px-4 py-2 md:px-6">
        <Breadcrumbs
          items={[
            { label: "Dashboard", href: "/dashboard" },
            {
              label: subject?.name ?? "Subject",
              href: subject ? `/subject/${subject.id}` : undefined,
            },
            { label: note.title },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1">
        <NoteEditor
          note={{
            id: note.id,
            title: note.title,
            content: note.content,
            subjectId: note.subject_id,
          }}
          initialMessages={(messages ?? []).map((m) => ({
            id: m.id,
            role: m.role as "user" | "assistant",
            content: m.content,
          }))}
          hasQuizzes={(quizCount ?? 0) > 0}
        />
      </div>
    </div>
  );
}
