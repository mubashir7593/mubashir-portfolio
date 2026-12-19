"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { deleteMediaFile } from "./actions";

type MediaFile = {
  name: string;
  path: string;
  url: string;
  createdAt: string | null;
  size: number | null;
  mimeType: string;
};

type DuplicateGroup = {
  hash: string;
  files: MediaFile[];
};

type Props = {
  initialFiles: MediaFile[];
  loadError?: string | null;
};

const formatSize = (bytes: number | null) => {
  if (bytes === null) return "Size unavailable";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const formatDate = (date: string | null) => {
  if (!date) return "Date unavailable";
  return new Date(date).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function MediaLibrary({
  initialFiles,
  loadError = null,
}: Props) {
  const [files, setFiles] = useState(initialFiles);
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    percent: number;
    completed: number;
    total: number;
    currentFile: string;
  } | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [selectedPaths, setSelectedPaths] = useState<string[]>([]);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [duplicateGroups, setDuplicateGroups] = useState<DuplicateGroup[]>([]);
  const [duplicateScanning, setDuplicateScanning] = useState(false);
  const [duplicateScanComplete, setDuplicateScanComplete] = useState(false);
  const [duplicateScanProgress, setDuplicateScanProgress] = useState("");
  const [message, setMessage] = useState("");
  const [previewFile, setPreviewFile] = useState<MediaFile | null>(null);
  const [error, setError] = useState(loadError || "");
  const fileInput = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const supabase = createClient();

  const filteredFiles = useMemo(() => {
    return files.filter((file) => {
      const matchesSearch =
        file.name.toLowerCase().includes(search.toLowerCase()) ||
        file.path.toLowerCase().includes(search.toLowerCase());

      const matchesFolder =
        folder === "all" ||
        (folder === "profile" && file.path.startsWith("profile/")) ||
        (folder === "resume" && file.path.startsWith("resume/")) ||
        (folder === "projects" &&
          file.path.startsWith("projects/") &&
          !file.path.startsWith("projects/gallery/")) ||
        (folder === "gallery" && file.path.startsWith("projects/gallery/")) ||
        (folder === "library" && file.path.startsWith("library/"));

      return matchesSearch && matchesFolder;
    });
  }, [files, search, folder]);

  const allVisibleSelected =
    filteredFiles.length > 0 &&
    filteredFiles.every((file) => selectedPaths.includes(file.path));

  function toggleSelectAllVisible() {
    const visiblePaths = filteredFiles.map((file) => file.path);

    if (allVisibleSelected) {
      setSelectedPaths((current) =>
        current.filter((path) => !visiblePaths.includes(path))
      );
    } else {
      setSelectedPaths((current) =>
        Array.from(new Set([...current, ...visiblePaths]))
      );
    }
  }

  const imageCount = files.filter((file) =>
    file.mimeType.startsWith("image/")
  ).length;

  const totalSize = files.reduce(
    (total, file) => total + (file.size || 0),
    0
  );

  const folderStats = [
    {
      label: "Profile",
      count: files.filter((file) => file.path.startsWith("profile/")).length,
      icon: "bi-person-circle",
    },
    {
      label: "Resume",
      count: files.filter((file) => file.path.startsWith("resume/")).length,
      icon: "bi-file-earmark-pdf",
    },
    {
      label: "Projects",
      count: files.filter(
        (file) =>
          file.path.startsWith("projects/") &&
          !file.path.startsWith("projects/gallery/")
      ).length,
      icon: "bi-folder",
    },
    {
      label: "Gallery",
      count: files.filter((file) =>
        file.path.startsWith("projects/gallery/")
      ).length,
      icon: "bi-images",
    },
    {
      label: "Library",
      count: files.filter((file) => file.path.startsWith("library/")).length,
      icon: "bi-collection",
    },
  ];
  async function handleUpload(selectedFiles: FileList | null) {
    if (!selectedFiles?.length) return;

    setMessage("");
    setError("");

    const selected = Array.from(selectedFiles);

    if (selected.length > 10) {
      setError("You can upload a maximum of 10 files at once.");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    for (const file of selected) {
      if (!allowedTypes.includes(file.type)) {
        setError("Only JPG, PNG and WebP images are allowed.");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(`"${file.name}" exceeds the 5 MB limit.`);
        return;
      }
    }

    const totalBytes = selected.reduce((sum, file) => sum + file.size, 0);
    let completedBytes = 0;

    setUploading(true);
    setUploadProgress({
      percent: 0,
      completed: 0,
      total: selected.length,
      currentFile: selected[0].name,
    });

    try {
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError || !session?.access_token) {
        throw new Error("Your session expired. Please log in again.");
      }

      const uploaded: MediaFile[] = [];

      for (let index = 0; index < selected.length; index++) {
        const file = selected[index];
        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `library/${crypto.randomUUID()}.${extension}`;

        setUploadProgress({
          percent: Math.round((completedBytes / totalBytes) * 100),
          completed: index,
          total: selected.length,
          currentFile: file.name,
        });

        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();

          const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
          const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

          if (!baseUrl || !anonKey) {
            reject(new Error("Supabase configuration is missing."));
            return;
          }

          const encodedPath = path
            .split("/")
            .map((segment) => encodeURIComponent(segment))
            .join("/");

          xhr.open(
            "POST",
            `${baseUrl}/storage/v1/object/portfolio-images/${encodedPath}`
          );

          xhr.setRequestHeader("apikey", anonKey);
          xhr.setRequestHeader(
            "Authorization",
            `Bearer ${session.access_token}`
          );
          xhr.setRequestHeader("Content-Type", file.type);
          xhr.setRequestHeader("Cache-Control", "3600");
          xhr.setRequestHeader("x-upsert", "false");

          xhr.upload.onprogress = (event) => {
            if (!event.lengthComputable) return;

            const overallPercent = Math.min(
              99,
              Math.round(
                ((completedBytes + event.loaded) / totalBytes) * 100
              )
            );

            setUploadProgress({
              percent: overallPercent,
              completed: index,
              total: selected.length,
              currentFile: file.name,
            });
          };

          xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve();
              return;
            }

            let message = `Upload failed for ${file.name}.`;

            try {
              const response = JSON.parse(xhr.responseText);
              message = response.message || response.error || message;
            } catch {
              // Keep the default error message.
            }

            reject(new Error(message));
          };

          xhr.onerror = () => {
            reject(new Error(`Network error while uploading ${file.name}.`));
          };

          xhr.onabort = () => {
            reject(new Error(`Upload cancelled for ${file.name}.`));
          };

          xhr.send(file);
        });

        const { data } = supabase.storage
          .from("portfolio-images")
          .getPublicUrl(path);

        uploaded.push({
          name: path.split("/").pop() || file.name,
          path,
          url: data.publicUrl,
          createdAt: new Date().toISOString(),
          size: file.size,
          mimeType: file.type,
        });

        completedBytes += file.size;

        setUploadProgress({
          percent: Math.round((completedBytes / totalBytes) * 100),
          completed: index + 1,
          total: selected.length,
          currentFile:
            index + 1 < selected.length
              ? selected[index + 1].name
              : "All uploads completed",
        });
      }

      setFiles((current) => [...uploaded, ...current]);
      setMessage(`${uploaded.length} image(s) uploaded successfully.`);
      setFolder("library");
      setUploadProgress({
        percent: 100,
        completed: selected.length,
        total: selected.length,
        currentFile: "All uploads completed",
      });

      router.refresh();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Upload failed."
      );
    } finally {
      setUploading(false);

      if (fileInput.current) {
        fileInput.current.value = "";
      }
    }
  }
  async function handleDelete(file: MediaFile) {
    const confirmed = window.confirm(
      `Delete "${file.name}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setDeleting(file.path);
    setMessage("");
    setError("");

    try {
      const result = await deleteMediaFile(file.path);

      if (!result.success) {
        throw new Error(result.error || "Delete failed.");
      }

      setFiles((current) =>
        current.filter((item) => item.path !== file.path)
      );
      setMessage("Media file deleted successfully.");
      router.refresh();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete file."
      );
    } finally {
      setDeleting(null);
    }
  }

  async function handleBulkDelete() {
    const selectedFiles = files.filter((file) =>
      selectedPaths.includes(file.path)
    );

    if (selectedFiles.length === 0 || bulkDeleting) return;

    const confirmed = window.confirm(
      `Delete ${selectedFiles.length} selected file(s) permanently? Files used by portfolio settings or projects will be protected. This cannot be undone.`
    );

    if (!confirmed) return;

    setBulkDeleting(true);
    setMessage("");
    setError("");

    const deletedPaths: string[] = [];
    const failedFiles: string[] = [];

    try {
      for (const file of selectedFiles) {
        try {
          const result = await deleteMediaFile(file.path);

          if (!result.success) {
            failedFiles.push(
              `${file.name}: ${result.error || "Delete failed"}`
            );
          } else {
            deletedPaths.push(file.path);
          }
        } catch (deleteError) {
          failedFiles.push(
            `${file.name}: ${
              deleteError instanceof Error
                ? deleteError.message
                : "Delete failed"
            }`
          );
        }
      }

      if (deletedPaths.length > 0) {
        setFiles((current) =>
          current.filter((file) => !deletedPaths.includes(file.path))
        );
      }

      setSelectedPaths([]);

      if (failedFiles.length > 0) {
        setError(
          `Deleted ${deletedPaths.length} file(s). ${failedFiles.length} file(s) could not be deleted: ${failedFiles.slice(0, 3).join(" | ")}`
        );
      } else {
        setMessage(`${deletedPaths.length} file(s) deleted successfully.`);
      }

      if (deletedPaths.length > 0) {
        router.refresh();
      }
    } finally {
      setBulkDeleting(false);
    }
  }

  async function scanForDuplicates() {
    if (duplicateScanning || files.length < 2) return;

    setDuplicateScanning(true);
    setDuplicateScanComplete(false);
    setDuplicateGroups([]);
    setDuplicateScanProgress("Preparing files...");
    setMessage("");
    setError("");

    const hashMap = new Map<string, MediaFile[]>();
    let failedCount = 0;

    try {
      for (let index = 0; index < files.length; index++) {
        const file = files[index];

        setDuplicateScanProgress(
          `Scanning ${index + 1} of ${files.length}: ${file.name}`
        );

        try {
          const response = await fetch(file.url, {
            cache: "no-store",
          });

          if (!response.ok) {
            throw new Error("File could not be downloaded.");
          }

          const buffer = await response.arrayBuffer();
          const digest = await crypto.subtle.digest("SHA-256", buffer);
          const hash = Array.from(
            new Uint8Array(digest),
            (byte) => byte.toString(16).padStart(2, "0")
          ).join("");

          const existing = hashMap.get(hash) || [];
          existing.push(file);
          hashMap.set(hash, existing);
        } catch {
          failedCount++;
        }
      }

      const groups = Array.from(hashMap.entries())
        .filter(([, matchingFiles]) => matchingFiles.length > 1)
        .map(([hash, matchingFiles]) => ({
          hash,
          files: matchingFiles,
        }));

      setDuplicateGroups(groups);
      setDuplicateScanComplete(true);

      const duplicateCopies = groups.reduce(
        (total, group) => total + group.files.length - 1,
        0
      );

      setDuplicateScanProgress(
        `Scan complete. ${files.length - failedCount} of ${files.length} files scanned.`
      );

      if (failedCount > 0) {
        setError(
          `${failedCount} file(s) could not be scanned. Results may be incomplete.`
        );
      }

      if (groups.length > 0) {
        setMessage(
          `Found ${groups.length} duplicate group(s) with ${duplicateCopies} extra copy/copies.`
        );
      } else if (failedCount === 0) {
        setMessage("Scan complete. No exact duplicate files found.");
      }
    } catch (scanError) {
      setError(
        scanError instanceof Error
          ? scanError.message
          : "Unable to scan media files."
      );
    } finally {
      setDuplicateScanning(false);
    }
  }

  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Public URL copied to clipboard.");
      setError("");
    } catch {
      setError("Could not copy URL. Please copy it manually.");
    }
  }

  return (
    <div className="container-fluid px-0">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <span className="text-primary small fw-bold">ASSET MANAGEMENT</span>
          <h2 className="fw-bold mb-1">Media Library</h2>
          <p className="text-secondary mb-0">
            Manage images stored in your portfolio storage.
          </p>
        </div>

        <div>
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={(event) => {
              void handleUpload(event.target.files);
            }}
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={uploading}
            onClick={() => fileInput.current?.click()}
          >
            {uploading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Uploading {uploadProgress?.percent ?? 0}%...
              </>
            ) : (
              <>
                <i className="bi bi-cloud-arrow-up me-2" />
                Upload Images
              </>
            )}
          </button>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-secondary small">Total Files</div>
                  <h3 className="fw-bold mb-0">{files.length}</h3>
                </div>
                <i className="bi bi-folder2-open fs-2 text-primary" />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-secondary small">Images</div>
                  <h3 className="fw-bold mb-0">{imageCount}</h3>
                </div>
                <i className="bi bi-image fs-2 text-success" />
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="text-secondary small">Storage Used</div>
                  <h3 className="fw-bold mb-0">{formatSize(totalSize)}</h3>
                </div>
                <i className="bi bi-hdd-stack fs-2 text-info" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <h6 className="fw-bold mb-0">Folder Statistics</h6>
            <span className="text-secondary small">
              {folderStats.length} folders
            </span>
          </div>

          <div className="row g-3">
            {folderStats.map((item) => (
              <div className="col-6 col-md-4 col-xl" key={item.label}>
                <div className="border rounded-3 p-3 h-100">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <i className={`bi ${item.icon} text-primary`} />
                    <span className="small text-secondary">{item.label}</span>
                  </div>
                  <h5 className="fw-bold mb-0">{item.count}</h5>
                  <span className="text-secondary small">files</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {uploadProgress && (
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
              <span className="fw-semibold">
                {uploading ? "Uploading images..." : "Upload progress"}
              </span>
              <span className="fw-bold text-primary">
                {uploadProgress.percent}%
              </span>
            </div>

            <div
              className="progress"
              role="progressbar"
              aria-label="Image upload progress"
              aria-valuenow={uploadProgress.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{ height: 12 }}
            >
              <div
                className="progress-bar progress-bar-striped"
                style={{ width: `${uploadProgress.percent}%` }}
              />
            </div>

            <div className="d-flex flex-wrap justify-content-between gap-2 mt-2">
              <span className="text-secondary small">
                {uploadProgress.completed} of {uploadProgress.total} files completed
              </span>
              <span className="text-secondary small text-truncate">
                {uploadProgress.currentFile}
              </span>
            </div>

            {!uploading && uploadProgress.percent === 100 && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary mt-3"
                onClick={() => setUploadProgress(null)}
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-secondary small">Total Files</div>
              <div className="fs-3 fw-bold">{files.length}</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-secondary small">Images</div>
              <div className="fs-3 fw-bold">{imageCount}</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="text-secondary small">Known Storage Size</div>
              <div className="fs-3 fw-bold">{formatSize(totalSize)}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <h5 className="fw-bold mb-1">
                <i className="bi bi-files me-2 text-primary" />
                Duplicate Media Detection
              </h5>
              <p className="text-secondary small mb-0">
                Compare actual file contents using SHA-256 fingerprints.
                No files are deleted automatically.
              </p>
            </div>

            <button
              type="button"
              className="btn btn-outline-primary"
              disabled={duplicateScanning || files.length < 2 || uploading || bulkDeleting || deleting !== null}
              onClick={() => void scanForDuplicates()}
            >
              {duplicateScanning ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Scanning...
                </>
              ) : (
                <>
                  <i className="bi bi-search me-2" />
                  Scan for Duplicates
                </>
              )}
            </button>
          </div>

          {duplicateScanProgress && (
            <div className="small text-secondary mt-3">
              {duplicateScanProgress}
            </div>
          )}

          {duplicateGroups.length > 0 && (
            <div className="mt-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h6 className="fw-bold mb-0">
                  {duplicateGroups.length} duplicate group(s) found
                </h6>
                <span className="text-secondary small">
                  First file in each group is treated as the copy to keep.
                </span>
              </div>

              {duplicateGroups.map((group, groupIndex) => (
                <div className="border rounded-3 p-3 mb-3" key={group.hash}>
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <span className="fw-semibold">
                      Duplicate Group {groupIndex + 1}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      disabled={duplicateScanning || uploading || bulkDeleting || deleting !== null}
                      onClick={() => {
                        const extraPaths = group.files
                          .slice(1)
                          .map((file) => file.path);

                        setSelectedPaths((current) =>
                          Array.from(new Set([...current, ...extraPaths]))
                        );
                        setMessage(
                          `${extraPaths.length} extra copy/copies selected. Review before deleting.`
                        );
                      }}
                    >
                      <i className="bi bi-check2-square me-1" />
                      Select Extra Copies ({group.files.length - 1})
                    </button>
                  </div>

                  {group.files.map((file, fileIndex) => (
                    <div
                      className="d-flex flex-wrap align-items-center justify-content-between gap-2 py-2 border-top"
                      key={file.path}
                    >
                      <div className="min-width-0">
                        <div className="fw-semibold small">
                          {file.name}
                          {fileIndex === 0 && (
                            <span className="badge bg-success ms-2">
                              Keep
                            </span>
                          )}
                        </div>
                        <div className="text-secondary small text-break">
                          {file.path}
                        </div>
                      </div>
                      <span className="text-secondary small">
                        {formatSize(file.size)}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {duplicateScanComplete && duplicateGroups.length === 0 && (
            <p className="text-success small mt-3 mb-0">
              <i className="bi bi-check-circle me-1" />
              No exact duplicate groups were found among successfully scanned files.
            </p>
          )}
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-3 mb-4">
            <div className="col-12 col-lg-6">
              <input
                className="form-control"
                placeholder="Search file name or folder..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="col-12 col-lg-6">
              <select
                className="form-select"
                value={folder}
                onChange={(event) => setFolder(event.target.value)}
              >
                <option value="all">All folders</option>
                <option value="profile">Profile</option>
                <option value="resume">Resume</option>
                <option value="projects">Project Covers</option>
                <option value="gallery">Project Gallery</option>
                <option value="library">Media Library uploads</option>
              </select>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Stored Files</h5>
            <span className="text-secondary small">
              {filteredFiles.length} file(s)
            </span>
          </div>

          {filteredFiles.length > 0 && (
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 p-3 border rounded-3">
              <div className="d-flex flex-wrap align-items-center gap-3">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-primary"
                  disabled={uploading || deleting !== null || bulkDeleting}
                  onClick={toggleSelectAllVisible}
                >
                  <i className={`bi ${allVisibleSelected ? "bi-check-square" : "bi-square"} me-1`} />
                  {allVisibleSelected ? "Deselect Visible" : "Select Visible"}
                </button>

                <span className="text-secondary small">
                  {selectedPaths.length} file(s) selected
                </span>
              </div>

              <button
                type="button"
                className="btn btn-sm btn-danger"
                disabled={
                  selectedPaths.length === 0 ||
                  uploading ||
                  deleting !== null ||
                  bulkDeleting
                }
                onClick={() => void handleBulkDelete()}
              >
                {bulkDeleting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-trash me-1" />
                    Delete Selected ({selectedPaths.length})
                  </>
                )}
              </button>
            </div>
          )}

          {filteredFiles.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-images display-4 text-secondary" />
              <h6 className="mt-3">No media files found</h6>
              <p className="text-secondary small mb-0">
                Upload images or change your search/filter.
              </p>
            </div>
          ) : (
            <div className="row g-3">
              {filteredFiles.map((file) => (
                <div className="col-12 col-sm-6 col-xl-4 col-xxl-3" key={file.path}>
                  <div className="border rounded-3 h-100 overflow-hidden">
                    <div
                      className="bg-light d-flex align-items-center justify-content-center"
                      style={{ height: 175, cursor: "zoom-in" }}
                      onClick={() => {
                        if (file.mimeType.startsWith("image/")) {
                          setPreviewFile(file);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          if (file.mimeType.startsWith("image/")) {
                            setPreviewFile(file);
                          }
                        }
                      }}
                    >
                      {file.mimeType.startsWith("image/") ? (
                        <img
                          src={file.url}
                          alt={file.name}
                          loading="lazy"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        <i className="bi bi-file-earmark fs-1 text-secondary" />
                      )}
                    </div>

                    <div className="p-3">
                      <div className="form-check mb-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id={`media-select-${file.path.replace(/[^a-zA-Z0-9_-]/g, "-")}`}
                          checked={selectedPaths.includes(file.path)}
                          disabled={uploading || deleting !== null || bulkDeleting}
                          onChange={(event) => {
                            setSelectedPaths((current) =>
                              event.target.checked
                                ? [...current, file.path]
                                : current.filter((path) => path !== file.path)
                            );
                          }}
                        />
                        <label
                          className="form-check-label small"
                          htmlFor={`media-select-${file.path.replace(/[^a-zA-Z0-9_-]/g, "-")}`}
                        >
                          Select this file
                        </label>
                      </div>

                      <div className="fw-semibold text-truncate" title={file.name}>
                        {file.name}
                      </div>
                      <div className="text-secondary small text-truncate" title={file.path}>
                        {file.path}
                      </div>
                      <div className="text-secondary small mt-2">
                        {formatSize(file.size)} · {formatDate(file.createdAt)}
                      </div>

                      <div className="d-flex gap-2 mt-3">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary flex-grow-1"
                          onClick={() => void copyUrl(file.url)}
                        >
                          <i className="bi bi-copy me-1" />
                          Copy URL
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          title="Delete file"
                          aria-label={`Delete ${file.name}`}
                          disabled={deleting !== null}
                          onClick={() => void handleDelete(file)}
                        >
                          {deleting === file.path ? (
                            <span className="spinner-border spinner-border-sm" />
                          ) : (
                            <i className="bi bi-trash" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {previewFile && (
        <div
          role="presentation"
          onClick={() => setPreviewFile(null)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setPreviewFile(null);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            background: "rgba(0, 0, 0, 0.85)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Preview ${previewFile.name}`}
            onClick={(event) => event.stopPropagation()}
            className="bg-white rounded-3 shadow-lg p-3"
            style={{
              width: "min(100%, 1000px)",
              maxHeight: "90vh",
              overflow: "auto",
            }}
          >
            <div className="d-flex justify-content-between align-items-center gap-3 mb-3">
              <div className="min-w-0">
                <h5 className="fw-bold mb-1 text-truncate">
                  {previewFile.name}
                </h5>
                <div className="text-secondary small text-truncate">
                  {previewFile.path}
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setPreviewFile(null)}
                aria-label="Close preview"
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="text-center">
              <img
                src={previewFile.url}
                alt={previewFile.name}
                style={{
                  maxWidth: "100%",
                  maxHeight: "68vh",
                  objectFit: "contain",
                }}
              />
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3">
              <span className="text-secondary small">
                {formatSize(previewFile.size)} · {formatDate(previewFile.createdAt)}
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void copyUrl(previewFile.url)}
              >
                <i className="bi bi-copy me-1" />
                Copy Image URL
              </button>
            </div>
          </div>
        </div>
      )}
      <p className="text-secondary small mt-3">
        File listing is limited to the latest 100 objects per folder.
        Files referenced by website settings or projects are protected from deletion.
      </p>
    </div>
  );
}





