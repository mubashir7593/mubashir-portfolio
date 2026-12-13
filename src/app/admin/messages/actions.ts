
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

export async function markMessageRead(id: string, isRead: boolean) {
  const supabase = await getAdminSupabase();

  if (!id) {
    return { success: false, error: "Invalid message ID." };
  }

  const { error } = await supabase
    .from("contact_messages")
    .update({ is_read: isRead })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

    await logAdminActivity({
    action: isRead ? "MARK_READ" : "MARK_UNREAD",
    entityType: "message",
    entityId: id,
    description: isRead ? "Marked a contact message as read" : "Marked a contact message as unread",
  });
revalidatePath("/admin/messages");

  return { success: true };
}

export async function deleteMessage(id: string) {
  const supabase = await getAdminSupabase();

  if (!id) {
    return { success: false, error: "Invalid message ID." };
  }

  const { error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

    await logAdminActivity({
    action: "DELETE",
    entityType: "message",
    entityId: id,
    description: "Deleted a contact message",
  });
revalidatePath("/admin/messages");

  return { success: true };
}
