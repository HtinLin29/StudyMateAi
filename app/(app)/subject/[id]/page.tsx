import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubjectView } from "@/components/subject-view";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const supabase = createClient();
  const { data: subject } = await supabase
    .from("subjects")
    .select("name")
    .eq("id", params.id)
    .single();

  return {
    title: subject?.name ?? "Subject",
  };
}

export default async function SubjectPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const { data: subject } = await supabase
    .from("subjects")
    .select("id, name")
    .eq("id", params.id)
    .single();

  if (!subject) {
    notFound();
  }

  const { data: notes } = await supabase
    .from("notes")
    .select("id, title, updated_at, created_at")
    .eq("subject_id", params.id)
    .order("updated_at", { ascending: false });

  return <SubjectView subject={subject} notes={notes ?? []} />;
}
