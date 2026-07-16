"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LayoutDashboard, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

type Subject = {
  id: string;
  name: string;
};

export function SidebarNav({
  subjects,
  onNavigate,
}: {
  subjects: Subject[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { t } = useI18n();
  const [activeSubjectId, setActiveSubjectId] = useState<string | null>(null);

  useEffect(() => {
    const noteMatch = pathname.match(/^\/note\/([^/]+)/);
    if (!noteMatch) {
      const subjectMatch = pathname.match(/^\/subject\/([^/]+)/);
      setActiveSubjectId(subjectMatch?.[1] ?? null);
      return;
    }

    let cancelled = false;
    const supabase = createClient();
    supabase
      .from("notes")
      .select("subject_id")
      .eq("id", noteMatch[1])
      .single()
      .then(({ data }) => {
        if (!cancelled) setActiveSubjectId(data?.subject_id ?? null);
      });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
      <Link
        href="/dashboard"
        onClick={onNavigate}
        className={cn(
          "flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          pathname === "/dashboard"
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        )}
      >
        <LayoutDashboard className="h-4 w-4" />
        {t("nav.dashboard")}
      </Link>
      <Link
        href="/account"
        onClick={onNavigate}
        className={cn(
          "flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          pathname.startsWith("/account")
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        )}
      >
        <UserRound className="h-4 w-4" />
        {t("nav.account")}
      </Link>
      <p className="mb-1 mt-4 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {t("nav.subjects")}
      </p>
      {subjects.length === 0 ? (
        <p className="px-3 text-sm text-muted-foreground">
          {t("dashboard.emptyTitle")}
        </p>
      ) : (
        subjects.map((subject) => {
          const isActive =
            activeSubjectId === subject.id ||
            pathname.startsWith(`/subject/${subject.id}`);
          return (
            <Link
              key={subject.id}
              href={`/subject/${subject.id}`}
              onClick={onNavigate}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <BookOpen className="h-4 w-4 shrink-0" />
              <span className="truncate">{subject.name}</span>
            </Link>
          );
        })
      )}
    </nav>
  );
}
