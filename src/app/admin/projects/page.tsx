
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";
import ProjectsManager from "./ProjectsManager";

async function ProjectsContent() {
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

  const { data: projects, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <ProjectsManager
      initialProjects={projects || []}
      fetchError={error?.message || ""}
    />
  );
}

export default function ProjectsPage() {
  return (
    <div className="admin-shell">
      <AdminSidebar />

      <main className="admin-main">
        <Suspense fallback={<div className="p-4">Loading projects...</div>}>
          <ProjectsContent />
        </Suspense>
      </main>
    </div>
  );
}
