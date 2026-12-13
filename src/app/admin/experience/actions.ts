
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

  return supabase;
}

function getExperienceData(formData: FormData) {
  return {
    role: String(formData.get("role") || "").trim(),
    company: String(formData.get("company") || "").trim(),
    location: String(formData.get("location") || "").trim() || null,
    start_date: String(formData.get("start_date") || "").trim() || null,
    end_date: String(formData.get("end_date") || "").trim() || null,
    current: formData.get("current") === "true",
    description: String(formData.get("description") || "").trim() || null,
    sort_order: Number(formData.get("sort_order") || 0),
  };
}

export async function createExperience(formData: FormData) {
  const supabase = await getAdminSupabase();
  const experience = getExperienceData(formData);

  if (!experience.role || !experience.company) {
    return {
      success: false,
      error: "Role and company are required.",
    };
  }

  if (experience.current) {
    experience.end_date = null;
  }

  const { error } = await supabase
    .from("experience")
    .insert(experience);

  if (error) {
    return { success: false, error: error.message };
  }

    await logAdminActivity({
    action: "CREATE",
    entityType: "experience",
    entityId: null,
    description: "Created an experience record",
  });
revalidatePath("/admin/experience");
  revalidatePath("/");

  return { success: true };
}

export async function updateExperience(
  id: string,
  formData: FormData
) {
  const supabase = await getAdminSupabase();
  const experience = getExperienceData(formData);

  if (!id || !experience.role || !experience.company) {
    return {
      success: false,
      error: "Please provide valid experience information.",
    };
  }

  if (experience.current) {
    experience.end_date = null;
  }

  const { error } = await supabase
    .from("experience")
    .update(experience)
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

    await logAdminActivity({
    action: "UPDATE",
    entityType: "experience",
    entityId: id,
    description: "Updated an experience record",
  });
revalidatePath("/admin/experience");
  revalidatePath("/");

  return { success: true };
}

export async function deleteExperience(id: string) {
  const supabase = await getAdminSupabase();

  if (!id) {
    return {
      success: false,
      error: "Invalid experience ID.",
    };
  }

  const { error } = await supabase
    .from("experience")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

    await logAdminActivity({
    action: "DELETE",
    entityType: "experience",
    entityId: id,
    description: "Deleted an experience record",
  });
revalidatePath("/admin/experience");
  revalidatePath("/");

  return { success: true };
}
