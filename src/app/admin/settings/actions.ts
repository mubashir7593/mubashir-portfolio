
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function getAdminSupabase() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  return supabase;
}

export async function createSetting(formData: FormData) {
  const supabase = await getAdminSupabase();

  const key = String(formData.get("key") || "").trim();
  const value = String(formData.get("value") || "").trim();

  if (!key || !value) {
    return { success: false, error: "Key and value are required." };
  }

  const { data: existing } = await supabase
    .from("site_settings")
    .select("id")
    .eq("key", key)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error: "This setting key already exists. Please edit it instead.",
    };
  }

  const { error } = await supabase.from("site_settings").insert({
    key,
    value,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/");

  return { success: true };
}

export async function updateSetting(id: string, formData: FormData) {
  const supabase = await getAdminSupabase();

  const key = String(formData.get("key") || "").trim();
  const value = String(formData.get("value") || "").trim();

  if (!id || !key || !value) {
    return { success: false, error: "All fields are required." };
  }

  const { data: existing } = await supabase
    .from("site_settings")
    .select("id")
    .eq("key", key)
    .neq("id", id)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error: "Another setting already uses this key.",
    };
  }

  const { error } = await supabase
    .from("site_settings")
    .update({
      key,
      value,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/");

  return { success: true };
}

export async function deleteSetting(id: string) {
  const supabase = await getAdminSupabase();

  if (!id) {
    return { success: false, error: "Invalid setting ID." };
  }

  const { error } = await supabase
    .from("site_settings")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/admin/settings");
  revalidatePath("/");

  return { success: true };
}
