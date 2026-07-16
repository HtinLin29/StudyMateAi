import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";

export default async function AppShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: subjects } = await supabase
    .from("subjects")
    .select("id, name")
    .order("created_at", { ascending: true });

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ||
    (user?.user_metadata?.name as string | undefined) ||
    null;

  return (
    <AppShell
      email={user?.email ?? null}
      displayName={displayName}
      subjects={subjects ?? []}
    >
      {children}
    </AppShell>
  );
}
