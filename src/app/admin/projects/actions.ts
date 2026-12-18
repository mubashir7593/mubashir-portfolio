"use server";

import { logAdminActivity } from "@/lib/admin-activity";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type ActionResult = {
  success: boolean;
  message: string;
};

async function getAdminClient() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { supabase: null, error: "Please login first." };
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    return { supabase: null, error: "Admin access denied." };
  }

  return { supabase, error: null };
}

function parseLines(value: FormDataEntryValue | null): string[] {
  return String(value || "")
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function getProjectData(formData: FormData) {
  const title = String(formData.get("title") || "").trim();
  const slugInput = String(formData.get("slug") || "").trim();

  const slug = (slugInput || title)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const technologies = String(formData.get("technologies") || "")
    .split(/[,;\r\n]+/)
    .map((item) => item.trim())
    .filter(Boolean);

  const visibility = String(
    formData.get("visibility") || "PUBLISHED"
  ).toUpperCase();

  return {
    title,
    slug,
    category: String(formData.get("category") || "").trim(),
    description: String(formData.get("description") || "").trim(),
    technologies,
    image_url: String(formData.get("image_url") || "").trim() || null,
    github_url: String(formData.get("github_url") || "").trim() || null,
    live_url: String(formData.get("live_url") || "").trim() || null,
    status: String(formData.get("status") || "IN_PROGRESS"),
    featured: formData.get("featured") === "true",
    sort_order: Number(formData.get("sort_order") || 0),

    overview: String(formData.get("overview") || "").trim() || null,
    problem_statement:
      String(formData.get("problem_statement") || "").trim() || null,
    solution: String(formData.get("solution") || "").trim() || null,
    key_features: parseLines(formData.get("key_features")),
    how_it_works:
      String(formData.get("how_it_works") || "").trim() || null,
    how_to_use:
      String(formData.get("how_to_use") || "").trim() || null,
    installation_guide:
      String(formData.get("installation_guide") || "").trim() || null,
    future_improvements:
      String(formData.get("future_improvements") || "").trim() || null,
    screenshots: parseLines(formData.get("screenshots")),
    visibility,
  };
}

function validateProject(project: ReturnType<typeof getProjectData>) {
  if (
    !project.title ||
    !project.slug ||
    !project.category ||
    !project.description
  ) {
    return "Title, slug, category and description are required.";
  }

  if (!Number.isFinite(project.sort_order)) {
    return "Sort order must be a valid number.";
  }

  if (!["PUBLISHED", "DRAFT"].includes(project.visibility)) {
    return "Invalid project visibility.";
  }

  return null;
}

function refreshProjects(slug?: string) {
  revalidatePath("/admin/projects");
  revalidatePath("/");
  revalidatePath("/projects");

  if (slug) {
    revalidatePath(`/projects/${slug}`);
  }
}

export async function createProject(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, message: error || "Unauthorized." };
  }

  const project = getProjectData(formData);
  const validationError = validateProject(project);

  if (validationError) {
    return { success: false, message: validationError };
  }

  const { data, error: insertError } = await supabase
    .from("projects")
    .insert(project)
    .select("id")
    .single();

  if (insertError) {
    return { success: false, message: insertError.message };
  }

  await logAdminActivity({
    action: "CREATE",
    entityType: "project",
    entityId: data?.id || null,
    description: `Created project: ${project.title}`,
  });

  refreshProjects(project.slug);

  return {
    success: true,
    message: "Project created successfully!",
  };
}

export async function updateProject(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, message: error || "Unauthorized." };
  }

  const id = String(formData.get("id") || "").trim();

  if (!id) {
    return { success: false, message: "Project ID is missing." };
  }

  const project = getProjectData(formData);
  const validationError = validateProject(project);

  if (validationError) {
    return { success: false, message: validationError };
  }

  const { error: updateError } = await supabase
    .from("projects")
    .update(project)
    .eq("id", id);

  if (updateError) {
    return { success: false, message: updateError.message };
  }

  await logAdminActivity({
    action: "UPDATE",
    entityType: "project",
    entityId: id,
    description: `Updated project: ${project.title}`,
  });

  refreshProjects(project.slug);

  return {
    success: true,
    message: "Project updated successfully!",
  };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, message: error || "Unauthorized." };
  }

  if (!id) {
    return { success: false, message: "Project ID is missing." };
  }

  const { data: existing } = await supabase
    .from("projects")
    .select("title, slug")
    .eq("id", id)
    .maybeSingle();

  const { error: deleteError } = await supabase
    .from("projects")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return { success: false, message: deleteError.message };
  }

  await logAdminActivity({
    action: "DELETE",
    entityType: "project",
    entityId: id,
    description: `Deleted project: ${existing?.title || id}`,
  });

  refreshProjects(existing?.slug || undefined);

  return {
    success: true,
    message: "Project deleted successfully!",
  };
}