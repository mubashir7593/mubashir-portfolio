
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";
import SettingsManager from "./SettingsManager";

async function SettingsContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: admin } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  const { data: settings, error } = await supabase
    .from("site_settings")
    .select("*")
    .order("key", { ascending: true });

  return (
    <SettingsManager
      initialSettings={settings || []}
      fetchError={error?.message || ""}
    />
  );
}

export default function SettingsPage() {
  return (
    <div className="admin-shell">
      <AdminSidebar />

      <main className="admin-main">
        <Suspense fallback={<div className="p-4">Loading settings...</div>}>
          <SettingsContent />
        </Suspense>
      </main>
    </div>
  );
}
