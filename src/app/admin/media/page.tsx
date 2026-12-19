import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";
import MediaLibrary from "./MediaLibrary";
import { listMediaFiles } from "./actions";

export const instant = false;

export const metadata = {
  title: "Media Library | Portfolio Admin",
};

export default async function MediaLibraryPage() {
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

  const result = await listMediaFiles();

  return (
    <div className="admin-shell">
      <AdminSidebar
        name={admin.name || "Administrator"}
        email={user.email || ""}
      />

      <main className="admin-main">
        <MediaLibrary
          initialFiles={result.files}
          loadError={result.success ? null : result.error}
        />

        <footer className="admin-footer">
          © 2026 Muhammad Mubashir Irshad. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
