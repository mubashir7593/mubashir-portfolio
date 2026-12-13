import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";
import SecurityManager from "./SecurityManager";

async function SecurityContent() {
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

  const { error: activityError } = await supabase
    .from("activity_logs")
    .select("id", { count: "exact", head: true });

  return (
    <div className="admin-shell">
      <AdminSidebar
        name={admin.name || "Administrator"}
        email={user.email || "Administrator"}
      />

      <main className="admin-main">
        <div className="security-page">
          <div className="security-page-heading">
            <div>
              <span className="security-eyebrow">ADMINISTRATION / PROTECTION</span>
              <h1>Security Center</h1>
              <p>Manage your administrator account security and review protection checks.</p>
            </div>
            <div className="security-heading-badge">
              <i className="bi bi-shield-check" />
              Admin Protected
            </div>
          </div>

          <SecurityManager
            email={user.email || ""}
            userId={user.id}
            adminName={admin.name || "Administrator"}
            activityLogsAvailable={!activityError}
          />
        </div>
      </main>
    </div>
  );
}

export default function SecurityPage() {
  return (
    <Suspense
      fallback={
        <div className="security-loading">
          <i className="bi bi-shield-lock" />
          <h3>Loading Security Center...</h3>
        </div>
      }
    >
      <SecurityContent />
    </Suspense>
  );
}