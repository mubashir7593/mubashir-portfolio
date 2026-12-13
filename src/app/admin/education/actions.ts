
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

function getEducationData(formData: FormData) {
  return {
    degree: String(formData.get("degree") || "").trim(),
    institution: String(formData.get("institution") || "").trim(),
    location: String(formData.get("location") || "").trim() || null,
    start_date: String(formData.get("start_date") || "").trim() || null,
    end_date: String(formData.get("end_date") || "").trim() || null,
    current: formData.get("current") === "true",
    description: String(formData.get("description") || "").trim() || null,
    sort_order: Number(formData.get("sort_order") || 0),
  };
}

export async function createEducation(formData: FormData) {
  const supabase = await getAdminSupabase();
  const education = getEducationData(formData);

  if (!education.degree || !education.institution) {
    return {
      success: false,
      error: "Degree and institution are required.",
    };
  }

  if (education.current) {
    education.end_date = null;
  }

  const { error } = await supabase
    .from("education")
    .insert(education);

  if (error) {
    return { success: false, error: error.message };
  }

    await logAdminActivity({
    action: "CREATE",
    entityType: "education",
    entityId: null,
    description: "Created an education record",
  });
revalidatePath("/admin/education");
  revalidatePath("/");

  return { success: true };
}

export async function updateEducation(
  id: string,
  formData: FormData
) {
  const supabase = await getAdminSupabase();
  const education = getEducationData(formData);

  if (!id || !education.degree || !education.institution) {
    return {
      success: false,
      error: "Please provide valid education information.",
    };
  }

  if (education.current) {
    education.end_date = null;
  }

  const { error } = await supabase
    .from("education")
    .update(education)
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

    await logAdminActivity({
    action: "UPDATE",
    entityType: "education",
    entityId: id,
    description: "Updated an education record",
  });
revalidatePath("/admin/education");
  revalidatePath("/");

  return { success: true };
}

export async function deleteEducation(id: string) {
  const supabase = await getAdminSupabase();

  if (!id) {
    return {
      success: false,
      error: "Invalid education ID.",
    };
  }

  const { error } = await supabase
    .from("education")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

    await logAdminActivity({
    action: "DELETE",
    entityType: "education",
    entityId: id,
    description: "Deleted an education record",
  });
revalidatePath("/admin/education");
  revalidatePath("/");

  return { success: true };
}
