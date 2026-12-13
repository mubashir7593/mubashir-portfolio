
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

function getSkillData(formData: FormData) {
  return {
    name: String(formData.get("name") || "").trim(),
    category: String(formData.get("category") || "").trim(),
    level: String(formData.get("level") || "").trim() || null,
    sort_order: Number(formData.get("sort_order") || 0),
  };
}

export async function createSkill(formData: FormData) {
  const supabase = await getAdminSupabase();
  const skill = getSkillData(formData);

  if (!skill.name || !skill.category) {
    return {
      success: false,
      error: "Skill name and category are required.",
    };
  }

  const { error } = await supabase
    .from("skills")
    .insert(skill);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

    await logAdminActivity({
    action: "CREATE",
    entityType: "skill",
    entityId: null,
    description: "Created a skill",
  });
revalidatePath("/admin/skills");
  revalidatePath("/");

  return { success: true };
}

export async function updateSkill(id: string, formData: FormData) {
  const supabase = await getAdminSupabase();
  const skill = getSkillData(formData);

  if (!id || !skill.name || !skill.category) {
    return {
      success: false,
      error: "Please provide valid skill information.",
    };
  }

  const { error } = await supabase
    .from("skills")
    .update(skill)
    .eq("id", id);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

    await logAdminActivity({
    action: "UPDATE",
    entityType: "skill",
    entityId: id,
    description: "Updated a skill",
  });
revalidatePath("/admin/skills");
  revalidatePath("/");

  return { success: true };
}

export async function deleteSkill(id: string) {
  const supabase = await getAdminSupabase();

  if (!id) {
    return {
      success: false,
      error: "Invalid skill ID.",
    };
  }

  const { error } = await supabase
    .from("skills")
    .delete()
    .eq("id", id);

  if (error) {
    return {
      success: false,
      error: error.message,
    };
  }

    await logAdminActivity({
    action: "DELETE",
    entityType: "skill",
    entityId: id,
    description: "Deleted a skill",
  });
revalidatePath("/admin/skills");
  revalidatePath("/");

  return { success: true };
}
