
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { saveMediaSetting } from "./actions";

type Props = {
  initialProfileImage?: string;
  initialResumeUrl?: string;
};

export default function MediaUploader({
  initialProfileImage = "",
  initialResumeUrl = "",
}: Props) {
  const [profileImage, setProfileImage] = useState(initialProfileImage);
  const [resumeUrl, setResumeUrl] = useState(initialResumeUrl);
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const router = useRouter();
  const supabase = createClient();

  async function handleUpload(
    file: File,
    type: "profile_image" | "resume_url"
  ) {
    setMessage("");
    setError("");

    const isImage = type === "profile_image";

    const allowedImageTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (isImage && !allowedImageTypes.includes(file.type)) {
      setError("Please select a JPG, PNG or WebP image.");
      return;
    }

    if (!isImage && file.type !== "application/pdf") {
      setError("Please select a PDF resume.");
      return;
    }

    const maxSize = isImage ? 5 * 1024 * 1024 : 10 * 1024 * 1024;

    if (file.size > maxSize) {
      setError(
        isImage
          ? "Image size must be less than 5 MB."
          : "Resume size must be less than 10 MB."
      );
      return;
    }

    setUploading(type);

    try {
      const extension = isImage
        ? file.name.split(".").pop()?.toLowerCase() || "jpg"
        : "pdf";

      const folder = isImage ? "profile" : "resume";

      const filePath = `${folder}/${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const {
        data: { publicUrl },
      } = supabase.storage
        .from("portfolio-images")
        .getPublicUrl(filePath);

      const result = await saveMediaSetting(type, publicUrl);

      if (!result.success) {
        throw new Error(result.error || "Unable to save media URL.");
      }

      if (isImage) {
        setProfileImage(publicUrl);
      } else {
        setResumeUrl(publicUrl);
      }

      setMessage(
        isImage
          ? "Profile image uploaded successfully."
          : "Resume uploaded successfully."
      );

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong during upload."
      );
    } finally {
      setUploading(null);
    }
  }

  return (
    <div className="settings-panel mt-4">
      <div className="settings-panel-header">
        <div>
          <span className="settings-eyebrow">MEDIA LIBRARY</span>
          <h5>Profile Image & Resume</h5>
        </div>
        <i className="bi bi-cloud-arrow-up settings-panel-icon" />
      </div>

      <div className="settings-panel-body">

        {message && (
          <div className="alert alert-success">{message}</div>
        )}

        {error && (
          <div className="alert alert-danger">{error}</div>
        )}

        {/* Profile Image */}
        <div className="mb-4">
          <label className="form-label fw-semibold">
            Profile Image
          </label>

          {profileImage && (
            <div className="mb-3">
              <img
                src={profileImage}
                alt="Profile preview"
                style={{
                  width: 110,
                  height: 110,
                  objectFit: "cover",
                  borderRadius: "50%",
                  border: "3px solid #e5e7eb",
                }}
              />
            </div>
          )}

          <input
            type="file"
            className="form-control"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading !== null}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file, "profile_image");
              e.target.value = "";
            }}
          />

          <small className="text-muted">
            JPG, PNG or WebP. Maximum size: 5 MB.
          </small>

          {uploading === "profile_image" && (
            <p className="mt-2 mb-0">Uploading profile image...</p>
          )}
        </div>

        <hr />

        {/* Resume */}
        <div className="mt-4">
          <label className="form-label fw-semibold">
            Resume / CV
          </label>

          {resumeUrl && (
            <div className="mb-3">
              <a
                href={resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                View current resume ↗
              </a>
            </div>
          )}

          <input
            type="file"
            className="form-control"
            accept="application/pdf,.pdf"
            disabled={uploading !== null}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUpload(file, "resume_url");
              e.target.value = "";
            }}
          />

          <small className="text-muted">
            PDF only. Maximum size: 10 MB.
          </small>

          {uploading === "resume_url" && (
            <p className="mt-2 mb-0">Uploading resume...</p>
          )}
        </div>

      </div>
    </div>
  );
}
