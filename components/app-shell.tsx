"use client";

import { SidebarProvider } from "@/components/sidebar-context";
import { AppSidebar } from "@/components/sidebar";
import { AppHeader } from "@/components/app-header";
import { PageTransition } from "@/components/page-transition";

type Subject = {
  id: string;
  name: string;
};

export function AppShell({
  email,
  displayName,
  subjects,
  children,
}: {
  email: string | null;
  displayName?: string | null;
  subjects: Subject[];
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex h-dvh overflow-hidden">
        <AppSidebar subjects={subjects} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <AppHeader email={email} displayName={displayName} />
          <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
            <PageTransition>{children}</PageTransition>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
