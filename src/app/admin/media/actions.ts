"use server";

import { createClient } from "@/lib/supabase/server";
import { logAdminActivity } from "@/lib/admin-activity";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

const BUCKET = "portfolio-images";

type MediaFile = {
  name: string;
  path: string;
  url: string;
  createdAt: string | null;
  size: number | null;
  mimeType: string;
};

async function getAdminClient() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: admin, error } = await supabase
    .from("admin_profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !admin) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  return supabase;
}

export async function listMediaFiles(): Promise<{
  success: boolean;
  files: MediaFile[];
  error?: string;
}> {
  try {
    const supabase = await getAdminClient();
    const collected = new Map<string, MediaFile>();
    const visitedFolders = new Set<string>();

    async function scanFolder(folder: string, depth = 0): Promise<void> {
      if (depth > 8 || visitedFolders.has(folder)) return;

      visitedFolders.add(folder);

      let offset = 0;
      const limit = 100;

      while (true) {
        const { data, error } = await supabase.storage
          .from(BUCKET)
          .list(folder, {
            limit,
            offset,
            sortBy: { column: "created_at", order: "desc" },
          });

        if (error) {
          throw new Error(
            `Storage listing failed for "${folder || "root"}": ${error.message}`
          );
        }

        const items = data || [];

        for (const item of items) {
          const path = folder ? `${folder}/${item.name}` : item.name;

          // Supabase Storage folders are virtual entries without an object ID.
          if (!item.id) {
            await scanFolder(path, depth + 1);
            continue;
          }

          const { data: publicData } = supabase.storage
            .from(BUCKET)
            .getPublicUrl(path);

          collected.set(path, {
            name: item.name,
            path,
            url: publicData.publicUrl,
            createdAt: item.created_at || null,
            size:
              typeof item.metadata?.size === "number"
                ? item.metadata.size
                : null,
            mimeType:
              typeof item.metadata?.mimetype === "string"
                ? item.metadata.mimetype
                : "application/octet-stream",
          });
        }

        if (items.length < limit) break;
        offset += limit;
      }
    }

    await scanFolder("");

    const files = Array.from(collected.values()).sort((a, b) =>
      (b.createdAt || "").localeCompare(a.createdAt || "")
    );

    return { success: true, files };
  } catch (error) {
    return {
      success: false,
      files: [],
      error:
        error instanceof Error
          ? error.message
          : "Unable to load media files.",
    };
  }
}
export async function deleteMediaFile(path: string): Promise<{
  success: boolean;
  error?: string;
}> {
  try {
    const supabase = await getAdminClient();

    const allowedPrefixes = [
      "profile/",
      "resume/",
      "projects/",
      "library/",
    ];

    if (
      !path ||
      path.includes("..") ||
      path.startsWith("/") ||
      !allowedPrefixes.some((prefix) => path.startsWith(prefix))
    ) {
      return { success: false, error: "Invalid media file path." };
    }

    const { data: publicData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(path);

    const publicUrl = publicData.publicUrl;

    // Protect media currently referenced by website settings.
    const { data: settings, error: settingsError } = await supabase
      .from("site_settings")
      .select("key, value");

    if (settingsError) {
      return {
        success: false,
        error: "Could not verify media references. Delete cancelled.",
      };
    }

    const settingReference = (settings || []).some(
      (item) => item.value === publicUrl
    );

    if (settingReference) {
      return {
        success: false,
        error: "This file is currently used in website settings.",
      };
    }

    // Protect project cover images and screenshots.
    const { data: projects, error: projectsError } = await supabase
      .from("projects")
      .select("title, image_url, screenshots");

    if (projectsError) {
      return {
        success: false,
        error: "Could not verify project references. Delete cancelled.",
      };
    }

    const projectReference = (projects || []).some((project) => {
      const coverUsed = project.image_url === publicUrl;
      const screenshotsUsed =
        Array.isArray(project.screenshots) &&
        project.screenshots.includes(publicUrl);

      return coverUsed || screenshotsUsed;
    });

    if (projectReference) {
      return {
        success: false,
        error: "This file is currently used by a project. Remove its reference first.",
      };
    }

    const { error } = await supabase.storage
      .from(BUCKET)
      .remove([path]);

    if (error) {
      return { success: false, error: error.message };
    }

    await logAdminActivity({
      action: "DELETE",
      entityType: "media",
      entityId: null,
      description: `Deleted media file "${path}" from portfolio storage.`,
    });

    revalidatePath("/admin/media");
    revalidatePath("/admin/projects");
    revalidatePath("/admin/settings");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Unable to delete media file.",
    };
  }
}

