"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { CreateSubjectDialog } from "@/components/create-subject-dialog";
import { SubjectActions } from "@/components/subject-actions";
import { useI18n } from "@/components/i18n-provider";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDate } from "@/lib/format-date";

type Subject = {
  id: string;
  name: string;
  created_at: string;
};

export function DashboardView({ subjects }: { subjects: Subject[] }) {
  const { t, locale } = useI18n();

  return (
    <div className="mx-auto max-w-5xl p-4 sm:p-6 md:p-8">
      <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {t("dashboard.title")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("dashboard.subtitle")}
          </p>
        </div>
        {subjects.length > 0 && (
          <div className="w-full shrink-0 sm:w-auto">
            <CreateSubjectDialog triggerLabel={t("dashboard.newSubject")} />
          </div>
        )}
      </div>

      {subjects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <BookOpen className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-medium">{t("dashboard.emptyTitle")}</h2>
          <p className="mt-2 max-w-sm text-sm text-muted-foreground">
            {t("dashboard.emptyDesc")}
          </p>
          <div className="mt-6">
            <CreateSubjectDialog triggerLabel={t("dashboard.createFirst")} />
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => (
            <div key={subject.id} className="relative group">
              <Link
                href={`/subject/${subject.id}`}
                className="block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="h-full transition-colors group-hover:border-primary/40 group-hover:bg-card/80">
                  <CardHeader className="pr-20">
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md bg-primary/15 text-primary transition-colors group-hover:bg-primary/25">
                      <BookOpen className="h-4 w-4" />
                    </div>
                    <CardTitle className="text-lg">{subject.name}</CardTitle>
                    <CardDescription>
                      {t("dashboard.created")}{" "}
                      {formatDate(subject.created_at, locale)}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
              <div className="absolute right-2 top-2 z-10">
                <SubjectActions
                  subjectId={subject.id}
                  subjectName={subject.name}
                  compact
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
