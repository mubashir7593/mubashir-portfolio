
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function submitContactMessage(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const subject = String(formData.get("subject") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!name || !email || !subject || !message) {
    return {
      success: false,
      error: "Please fill in all fields.",
    };
  }

  if (
    name.length > 100 ||
    email.length > 254 ||
    subject.length > 200 ||
    message.length > 5000
  ) {
    return {
      success: false,
      error: "Some fields exceed the allowed length.",
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return {
      success: false,
      error: "Please enter a valid email address.",
    };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("contact_messages")
    .insert({
      name,
      email,
      subject,
      message,
    });

  if (error) {
    return {
      success: false,
      error: "Message could not be sent. Please try again.",
    };
  }

  revalidatePath("/admin/messages");

  return {
    success: true,
    message: "Your message has been sent successfully!",
  };
}
