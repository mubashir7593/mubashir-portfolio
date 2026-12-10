
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";
import ExperienceManager from "./ExperienceManager";

async function ExperienceContent() {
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

  const { data: experience, error } = await supabase
    .from("experience")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <ExperienceManager
      initialExperience={experience || []}
      fetchError={error?.message || ""}
    />
  );
}

export default function ExperiencePage() {
  return (
    <div className="admin-shell">
      <AdminSidebar />

      <main className="admin-main">
        <Suspense fallback={<div className="p-4">Loading experience...</div>}>
          <ExperienceContent />
        </Suspense>
      </main>
    </div>
  );
}
