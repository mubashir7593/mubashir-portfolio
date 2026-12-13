"use server";

import { logAdminActivity } from "@/lib/admin-activity";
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

  if (error) return { success: false, error: error.message };

  await logAdminActivity({
    action: "CREATE",
    entityType: "setting",
    entityId: null,
    description: `Created setting "${key}" with value: "${value.slice(0, 120)}"`,
  });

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

  const { data: currentSetting } = await supabase
    .from("site_settings")
    .select("key, value")
    .eq("id", id)
    .maybeSingle();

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

  if (error) return { success: false, error: error.message };

  const oldKey = currentSetting?.key || key;
  const oldValue = currentSetting?.value || "";

  await logAdminActivity({
    action: "UPDATE",
    entityType: "setting",
    entityId: id,
    description: `Updated "${oldKey}". Previous value: "${oldValue.slice(0, 80)}" | New value: "${value.slice(0, 80)}"`,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/");

  return { success: true };
}

export async function deleteSetting(id: string) {
  const supabase = await getAdminSupabase();

  if (!id) {
    return { success: false, error: "Invalid setting ID." };
  }

  const { data: deletedSetting } = await supabase
    .from("site_settings")
    .select("key, value")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("site_settings")
    .delete()
    .eq("id", id);

  if (error) return { success: false, error: error.message };

  await logAdminActivity({
    action: "DELETE",
    entityType: "setting",
    entityId: id,
    description: `Deleted setting "${deletedSetting?.key || id}". Previous value: "${(deletedSetting?.value || "").slice(0, 80)}"`,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/");

  return { success: true };
}

export async function saveMediaSetting(key: string, value: string) {
  const supabase = await getAdminSupabase();

  const allowedKeys = ["profile_image", "resume_url"];

  if (!allowedKeys.includes(key)) {
    return { success: false, error: "Invalid media setting." };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    return { success: false, error: "Supabase URL is not configured." };
  }

  const allowedPrefix =
    `${supabaseUrl}/storage/v1/object/public/portfolio-images/`;

  if (!value || !value.startsWith(allowedPrefix) || value.includes("..")) {
    return { success: false, error: "Invalid portfolio storage URL." };
  }

  const { data: previousMedia } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", key)
    .maybeSingle();

  const { error } = await supabase.from("site_settings").upsert(
    {
      key,
      value,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" }
  );

  if (error) return { success: false, error: error.message };

  await logAdminActivity({
    action: "UPLOAD",
    entityType: "media",
    entityId: null,
    description: `Updated media setting "${key}". Previous value: "${(previousMedia?.value || "None").slice(0, 80)}"`,
  });

  revalidatePath("/admin/settings");
  revalidatePath("/");

  return { success: true };
}
