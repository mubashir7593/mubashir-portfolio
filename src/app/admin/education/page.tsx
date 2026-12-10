
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";
import EducationManager from "./EducationManager";

async function EducationContent() {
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

  const { data: education, error } = await supabase
    .from("education")
    .select("*")
    .order("sort_order", { ascending: true });

  return (
    <EducationManager
      initialEducation={education || []}
      fetchError={error?.message || ""}
    />
  );
}

export default function EducationPage() {
  return (
    <div className="admin-shell">
      <AdminSidebar />

      <main className="admin-main">
        <Suspense fallback={<div className="p-4">Loading education...</div>}>
          <EducationContent />
        </Suspense>
      </main>
    </div>
  );
}

