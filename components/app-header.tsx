"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Menu, UserRound } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/components/i18n-provider";
import { useSidebar } from "@/components/sidebar-context";
import { Logo } from "@/components/logo";
import { SettingsMenu } from "@/components/settings-menu";
import { Button } from "@/components/ui/button";

export function AppHeader({
  email,
  displayName,
}: {
  email: string | null;
  displayName?: string | null;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const { toggle } = useSidebar();
  const label = displayName?.trim() || email;
  const initial = (label?.[0] ?? "U").toUpperCase();

  async function handleLogout() {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error(t("toast.failedLogout"), { description: error.message });
      return;
    }
    toast.success(t("toast.loggedOut"));
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex h-14 w-full shrink-0 items-center justify-between gap-2 border-b border-border bg-background/80 px-3 backdrop-blur sm:gap-3 sm:px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-11 w-11 shrink-0 md:hidden"
          onClick={toggle}
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <Logo href="/dashboard" className="text-base sm:text-lg md:hidden" />
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 md:gap-3">
        <SettingsMenu />
        <Link
          href="/account"
          className="flex items-center gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title={t("account.openSettings")}
        >
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-semibold text-primary"
            aria-hidden
          >
            {initial}
          </div>
          <span className="hidden max-w-[200px] truncate text-sm text-muted-foreground md:inline">
            {label ?? t("nav.signedIn")}
          </span>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="hidden h-9 text-muted-foreground hover:text-foreground sm:inline-flex"
        >
          <Link href="/account">
            <UserRound className="h-4 w-4" />
            <span className="hidden lg:inline">{t("nav.account")}</span>
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="h-11 gap-2 px-2 text-muted-foreground hover:text-foreground sm:h-9 sm:px-3"
          aria-label={t("nav.logout")}
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">{t("nav.logout")}</span>
        </Button>
      </div>
    </header>
  );
}
