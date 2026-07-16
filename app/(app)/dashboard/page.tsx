import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard-view";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: subjects } = await supabase
    .from("subjects")
    .select("id, name, created_at")
    .order("created_at", { ascending: false });

  return <DashboardView subjects={subjects ?? []} />;
}
