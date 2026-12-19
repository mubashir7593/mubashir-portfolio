"use server";

import { logAdminActivity } from "@/lib/admin-activity";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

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

function getTestimonialData(formData: FormData) {
  return {
    client_name: String(formData.get("client_name") || "").trim(),
    client_role: String(formData.get("client_role") || "").trim() || null,
    company: String(formData.get("company") || "").trim() || null,
    content: String(formData.get("content") || "").trim(),
    rating: Number(formData.get("rating") || 5),
    avatar_url: String(formData.get("avatar_url") || "").trim() || null,
    visibility: String(formData.get("visibility") || "DRAFT").toUpperCase(),
    sort_order: Number(formData.get("sort_order") || 0),
  };
}

function validateTestimonial(
  testimonial: ReturnType<typeof getTestimonialData>
) {
  if (!testimonial.client_name || !testimonial.content) {
    return "Client name and testimonial content are required.";
  }

  if (
    !Number.isInteger(testimonial.rating) ||
    testimonial.rating < 1 ||
    testimonial.rating > 5
  ) {
    return "Rating must be between 1 and 5.";
  }

  if (!Number.isFinite(testimonial.sort_order)) {
    return "Display order must be a valid number.";
  }

  if (!["PUBLISHED", "DRAFT"].includes(testimonial.visibility)) {
    return "Invalid testimonial visibility.";
  }

  if (
    testimonial.avatar_url &&
    !/^https?:\/\/.+/i.test(testimonial.avatar_url)
  ) {
    return "Avatar URL must start with http:// or https://.";
  }

  return null;
}

function refreshTestimonials() {
  revalidatePath("/admin/testimonials");
  revalidatePath("/");
}

export async function createTestimonial(
  formData: FormData
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, message: error || "Unauthorized." };
  }

  const testimonial = getTestimonialData(formData);
  const validationError = validateTestimonial(testimonial);

  if (validationError) {
    return { success: false, message: validationError };
  }

  const { data, error: insertError } = await supabase
    .from("testimonials")
    .insert(testimonial)
    .select("id")
    .single();

  if (insertError) {
    return { success: false, message: insertError.message };
  }

  await logAdminActivity({
    action: "CREATE",
    entityType: "testimonial",
    entityId: data.id,
    description: `Created testimonial from ${testimonial.client_name}`,
  });

  refreshTestimonials();

  return { success: true, message: "Testimonial created successfully!" };
}

export async function updateTestimonial(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, message: error || "Unauthorized." };
  }

  if (!id) {
    return { success: false, message: "Testimonial ID is missing." };
  }

  const testimonial = getTestimonialData(formData);
  const validationError = validateTestimonial(testimonial);

  if (validationError) {
    return { success: false, message: validationError };
  }

  const { error: updateError } = await supabase
    .from("testimonials")
    .update({
      ...testimonial,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (updateError) {
    return { success: false, message: updateError.message };
  }

  await logAdminActivity({
    action: "UPDATE",
    entityType: "testimonial",
    entityId: id,
    description: `Updated testimonial from ${testimonial.client_name}`,
  });

  refreshTestimonials();

  return { success: true, message: "Testimonial updated successfully!" };
}

export async function deleteTestimonial(
  id: string
): Promise<ActionResult> {
  const { supabase, error } = await getAdminClient();

  if (!supabase) {
    return { success: false, message: error || "Unauthorized." };
  }

  if (!id) {
    return { success: false, message: "Testimonial ID is missing." };
  }

  const { data: existing } = await supabase
    .from("testimonials")
    .select("client_name")
    .eq("id", id)
    .maybeSingle();

  const { error: deleteError } = await supabase
    .from("testimonials")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return { success: false, message: deleteError.message };
  }

  await logAdminActivity({
    action: "DELETE",
    entityType: "testimonial",
    entityId: id,
    description: `Deleted testimonial from ${existing?.client_name || id}`,
  });

  refreshTestimonials();

  return { success: true, message: "Testimonial deleted successfully!" };
}
