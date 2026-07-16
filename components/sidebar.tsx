"use client";

import { Logo } from "@/components/logo";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { SidebarNav } from "@/components/sidebar-nav";
import { useSidebar } from "@/components/sidebar-context";

type Subject = {
  id: string;
  name: string;
};

export function AppSidebar({ subjects }: { subjects: Subject[] }) {
  const { open, setOpen } = useSidebar();

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden h-full w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="flex h-14 items-center px-4">
          <Logo href="/dashboard" />
        </div>
        <Separator />
        <SidebarNav subjects={subjects} />
      </aside>

      {/* Mobile drawer */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="flex w-[min(100%,20rem)] flex-col bg-sidebar p-0"
        >
          <div className="flex h-14 items-center border-b border-sidebar-border px-4 pr-12">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <Logo href="/dashboard" className="text-lg" />
          </div>
          <SidebarNav subjects={subjects} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
