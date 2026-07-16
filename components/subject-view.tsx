"use client";

import Link from "next/link";
import { FileText } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CreateNoteDialog } from "@/components/create-note-dialog";
import { SubjectActions } from "@/components/subject-actions";
import { useI18n } from "@/components/i18n-provider";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDateTime } from "@/lib/format-date";

type Note = {
  id: string;
  title: string;
  updated_at: string | null;
  created_at: string;
};

export function SubjectView({
  subject,
  notes,
}: {
  subject: { id: string; name: string };
  notes: Note[];
}) {
  const { t, locale } = useI18n();

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6 md:p-8">
      <Breadcrumbs
        className="mb-4"
        items={[
          { label: t("nav.dashboard"), href: "/dashboard" },
          { label: subject.name },
        ]}
      />

      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {subject.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("subject.notesIn")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SubjectActions subjectId={subject.id} subjectName={subject.name} />
          {notes.length > 0 && <CreateNoteDialog subjectId={subject.id} />}
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <FileText className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-medium">{t("subject.emptyTitle")}</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {t("subject.emptyDesc")}
          </p>
          <div className="mt-6">
            <CreateNoteDialog
              subjectId={subject.id}
              triggerLabel={t("subject.createFirst")}
            />
          </div>
        </div>
      ) : (
        <div className="grid gap-3">
          {notes.map((note) => (
            <Link
              key={note.id}
              href={`/note/${note.id}`}
              className="group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="transition-colors group-hover:border-primary/40 group-hover:bg-card/80">
                <CardHeader className="flex-row items-center gap-3 space-y-0 py-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/15 text-primary transition-colors group-hover:bg-primary/25">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{note.title}</CardTitle>
                    <CardDescription>
                      {t("subject.updated")}{" "}
                      {formatDateTime(
                        note.updated_at ?? note.created_at,
                        locale
                      )}
                    </CardDescription>
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
