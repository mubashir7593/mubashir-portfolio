import { createClient } from "@/lib/supabase/server";

type ActivityInput = {
  action: string;
  entityType: string;
  entityId?: string | null;
  description: string;
};

export async function logAdminActivity(input: ActivityInput) {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return;

    const { data: admin, error: adminError } = await supabase
      .from("admin_profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (adminError || !admin) return;

    const { error } = await supabase.from("activity_logs").insert({
      admin_id: user.id,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      description: input.description,
    });

    if (error) {
      console.error("Activity log insert failed:", error.message);
    }
  } catch (error) {
    console.error("Activity logging failed:", error);
  }
}
