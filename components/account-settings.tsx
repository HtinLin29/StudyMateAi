"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Check,
  Languages,
  Loader2,
  Monitor,
  Moon,
  Sun,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { useI18n } from "@/components/i18n-provider";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { formatDate } from "@/lib/format-date";
import type { Locale } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

type AccountSettingsProps = {
  email: string;
  displayName: string;
  createdAt: string | null;
  userId: string;
};

export function AccountSettings({
  email: initialEmail,
  displayName: initialName,
  createdAt,
  userId,
}: AccountSettingsProps) {
  const router = useRouter();
  const { t, locale, setLocale, locales } = useI18n();
  const { theme, setTheme } = useTheme();

  const [displayName, setDisplayName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [savingProfile, setSavingProfile] = useState(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  const [deleteText, setDeleteText] = useState("");
  const [deleting, setDeleting] = useState(false);

  const initial = (displayName || email)?.[0]?.toUpperCase() ?? "U";

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    const supabase = createClient();

    const updates: {
      data: { full_name: string };
      email?: string;
    } = {
      data: { full_name: displayName.trim() },
    };

    if (email.trim() && email.trim() !== initialEmail) {
      updates.email = email.trim();
    }

    const { error } = await supabase.auth.updateUser(updates);
    setSavingProfile(false);

    if (error) {
      toast.error(t("toast.profileFailed"), { description: error.message });
      return;
    }

    toast.success(t("account.savedProfile"));
    router.refresh();
  }

  async function updatePassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error(t("account.passwordTooShort"));
      return;
    }
    if (password !== confirmPassword) {
      toast.error(t("account.passwordMismatch"));
      return;
    }

    setSavingPassword(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    setSavingPassword(false);

    if (error) {
      toast.error(t("toast.passwordFailed"), { description: error.message });
      return;
    }

    setPassword("");
    setConfirmPassword("");
    toast.success(t("account.savedPassword"));
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success(t("toast.loggedOut"));
    router.push("/login");
    router.refresh();
  }

  async function handleDeleteAccount() {
    if (deleteText !== "DELETE") return;
    setDeleting(true);

    try {
      const res = await fetch("/api/account/delete", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(t("toast.deleteFailed"), {
          description: data.error ?? "Please try again.",
        });
        return;
      }
      toast.success(t("account.deleted"));
      router.push("/");
      router.refresh();
    } catch {
      toast.error(t("toast.deleteFailed"));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 sm:p-6 md:p-8">
      <Breadcrumbs
        items={[
          { label: t("nav.dashboard"), href: "/dashboard" },
          { label: t("account.title") },
        ]}
      />

      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {t("account.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("account.subtitle")}
        </p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center gap-4 space-y-0">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/20 text-xl font-semibold text-primary">
            {initial}
          </div>
          <div className="min-w-0">
            <CardTitle className="truncate text-lg">
              {displayName || email}
            </CardTitle>
            <CardDescription className="truncate">{email}</CardDescription>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("account.profile")}</CardTitle>
          <CardDescription>{t("account.profileDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="display-name">{t("account.displayName")}</Label>
              <Input
                id="display-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder={t("account.displayNamePlaceholder")}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="account-email">{t("account.email")}</Label>
              <Input
                id="account-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {t("account.emailHint")}
              </p>
            </div>
            <Button type="submit" disabled={savingProfile} className="min-h-11">
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t("account.saveProfile")
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("account.security")}</CardTitle>
          <CardDescription>{t("account.securityDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={updatePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">{t("account.newPassword")}</Label>
              <PasswordInput
                id="new-password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">
                {t("account.confirmPassword")}
              </Label>
              <PasswordInput
                id="confirm-password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={6}
              />
            </div>
            <Button
              type="submit"
              disabled={savingPassword || !password}
              className="min-h-11"
            >
              {savingPassword ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t("account.updatePassword")
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("account.preferences")}</CardTitle>
          <CardDescription>{t("account.preferencesDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>{t("nav.theme")}</Label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "light", icon: Sun, label: t("theme.light") },
                  { value: "dark", icon: Moon, label: t("theme.dark") },
                  { value: "system", icon: Monitor, label: t("theme.system") },
                ] as const
              ).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTheme(item.value)}
                  className={cn(
                    "flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg border px-2 py-3 text-xs transition-colors hover:bg-accent",
                    theme === item.value &&
                      "border-primary bg-primary/10 text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                  {theme === item.value && <Check className="h-3 w-3" />}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Languages className="h-3.5 w-3.5" />
              {t("nav.language")}
            </Label>
            <div className="grid gap-2 sm:grid-cols-2">
              {locales.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code as Locale)}
                  className={cn(
                    "flex min-h-11 items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors hover:bg-accent",
                    locale === item.code &&
                      "border-primary bg-primary/10 text-foreground"
                  )}
                >
                  <span>{item.nativeLabel}</span>
                  {locale === item.code && <Check className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{t("account.overview")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-4 border-b pb-3">
            <span className="text-muted-foreground">
              {t("account.memberSince")}
            </span>
            <span className="font-medium">
              {createdAt ? formatDate(createdAt, locale) : "—"}
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="shrink-0 text-muted-foreground">
              {t("account.userId")}
            </span>
            <span className="break-all text-right font-mono text-xs">
              {userId}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-lg text-destructive">
            {t("account.danger")}
          </CardTitle>
          <CardDescription>{t("account.dangerDesc")}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button
            variant="outline"
            className="min-h-11"
            onClick={handleSignOut}
          >
            {t("account.signOut")}
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="min-h-11">
                <UserRound className="h-4 w-4" />
                {t("account.deleteAccount")}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("account.deleteTitle")}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t("account.deleteDesc")}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="space-y-2 py-2">
                <Label htmlFor="delete-confirm">
                  {t("account.deleteConfirm")}
                </Label>
                <Input
                  id="delete-confirm"
                  value={deleteText}
                  onChange={(e) => setDeleteText(e.target.value)}
                  placeholder="DELETE"
                />
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={deleting}>
                  {t("common.cancel")}
                </AlertDialogCancel>
                <AlertDialogAction
                  disabled={deleting || deleteText !== "DELETE"}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={(e) => {
                    e.preventDefault();
                    void handleDeleteAccount();
                  }}
                >
                  {deleting ? t("account.deleting") : t("account.deleteAccount")}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
