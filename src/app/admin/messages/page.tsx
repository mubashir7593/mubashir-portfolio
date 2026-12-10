
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";
import MessagesManager from "./MessagesManager";

async function MessagesContent() {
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

  const { data: messages, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <MessagesManager
      initialMessages={messages || []}
      fetchError={error?.message || ""}
    />
  );
}

export default function MessagesPage() {
  return (
    <div className="admin-shell">
      <AdminSidebar />

      <main className="admin-main">
        <Suspense fallback={<div className="p-4">Loading messages...</div>}>
          <MessagesContent />
        </Suspense>
      </main>
    </div>
  );
}
