import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";
import AnalyticsDashboard from "./AnalyticsDashboard";

export const instant = false;

export const metadata = {
  title: "Website Analytics | Portfolio Admin",
};

export default async function AnalyticsPage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admin_profiles")
    .select("name")
    .eq("id", user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  const { data, error } = await supabase
    .from("analytics_events")
    .select(
      "visitor_id, page_path, project_slug, referrer_host, device_type, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(10000);

  return (
    <div className="admin-shell">
      <AdminSidebar
        name={admin.name || "Administrator"}
        email={user.email || ""}
      />

      <main className="admin-main">
        <AnalyticsDashboard
          events={data || []}
          loadError={error?.message || null}
        />

        <footer className="admin-footer">
          © 2026 Muhammad Mubashir Irshad. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
