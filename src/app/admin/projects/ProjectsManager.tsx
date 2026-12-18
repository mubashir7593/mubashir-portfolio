"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createProject,
  updateProject,
  deleteProject,
} from "./actions";
import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title: string;
  slug: string;
  category: string;
  description: string;
  overview?: string | null;
  problem_statement?: string | null;
  solution?: string | null;
  key_features?: string[] | null;
  how_it_works?: string | null;
  how_to_use?: string | null;
  installation_guide?: string | null;
  screenshots?: string[] | null;
  future_improvements?: string | null;
  technologies: string[] | null;
  image_url: string | null;
  github_url: string | null;
  live_url: string | null;
  status: string | null;
  visibility?: string | null;
  featured: boolean | null;
  sort_order: number | null;
  created_at: string | null;
};

const emptyForm = {
  id: "",
  title: "",
  slug: "",
  category: "Web Development",
  description: "",
  overview: "",
  problem_statement: "",
  solution: "",
  key_features: "",
  how_it_works: "",
  how_to_use: "",
  installation_guide: "",
  screenshots: "",
  future_improvements: "",
  technologies: "",
  image_url: "",
  github_url: "",
  live_url: "",
  status: "IN_PROGRESS",
  visibility: "PUBLISHED",
  featured: false,
  sort_order: 0,
};

export default function ProjectsManager({
  initialProjects,
  fetchError,
}: {
  initialProjects: Project[];
  fetchError: string;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [projects, setProjects] = useState(initialProjects);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingScreenshots, setUploadingScreenshots] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [visibilityFilter, setVisibilityFilter] = useState("ALL");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

  const categories = useMemo(
    () => Array.from(new Set(projects.map((project) => project.category))),
    [projects]
  );

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.title.toLowerCase().includes(search.toLowerCase()) ||
        project.slug.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "ALL" ||
        project.category === categoryFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        project.status === statusFilter;

      const matchesVisibility =
        visibilityFilter === "ALL" ||
        (project.visibility || "PUBLISHED") === visibilityFilter;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesVisibility
      );
    });
  }, [projects, search, categoryFilter, statusFilter, visibilityFilter]);

  function updateField(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value, type } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]:
        type === "checkbox"
          ? (e.target as HTMLInputElement).checked
          : name === "sort_order"
            ? Number(value)
            : value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditing(false);
    setSelectedImage(null);
    setImagePreview("");
  }

  function editProject(project: Project) {
    setForm({
      id: project.id,
      title: project.title,
      slug: project.slug,
      category: project.category,
      description: project.description,
      overview: project.overview || "",
      problem_statement: project.problem_statement || "",
      solution: project.solution || "",
      key_features: (project.key_features || []).join("\n"),
      how_it_works: project.how_it_works || "",
      how_to_use: project.how_to_use || "",
      installation_guide: project.installation_guide || "",
      screenshots: (project.screenshots || []).join("\n"),
      future_improvements: project.future_improvements || "",
      technologies: (project.technologies || []).join(", "),
      image_url: project.image_url || "",
      github_url: project.github_url || "",
      live_url: project.live_url || "",
      status: project.status || "IN_PROGRESS",
      visibility: project.visibility || "PUBLISHED",
      featured: Boolean(project.featured),
      sort_order: project.sort_order ?? 0,
    });

    setSelectedImage(null);
    setImagePreview(project.image_url || "");
    setEditing(true);
    setMessage("");

    document.getElementById("project-form")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  async function handleImageUpload() {
    if (!selectedImage) {
      setMessage("Please select an image first.");
      setMessageType("danger");
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5MB.");
      setMessageType("danger");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(selectedImage.type)) {
      setMessage("Only JPG, PNG and WebP images are allowed.");
      setMessageType("danger");
      return;
    }

    setUploadingImage(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please login to admin dashboard again.");
      }

      const fileExt =
        selectedImage.name.split(".").pop()?.toLowerCase() || "jpg";

      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `projects/${fileName}`;

      const { error } = await supabase.storage
        .from("portfolio-images")
        .upload(filePath, selectedImage, {
          cacheControl: "3600",
          upsert: false,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("portfolio-images")
        .getPublicUrl(filePath);

      setForm((previous) => ({
        ...previous,
        image_url: data.publicUrl,
      }));

      setImagePreview(data.publicUrl);
      setSelectedImage(null);

      setMessage("Image uploaded successfully!");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Image upload failed."
      );
      setMessageType("danger");
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleScreenshotUpload(files: FileList | null) {
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files);

    if (selectedFiles.length > 10) {
      setMessage("You can upload a maximum of 10 screenshots at once.");
      setMessageType("danger");
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    for (const file of selectedFiles) {
      if (!allowedTypes.includes(file.type)) {
        setMessage("Only JPG, PNG and WebP screenshots are allowed.");
        setMessageType("danger");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setMessage(`${file.name} exceeds the 5MB limit.`);
        setMessageType("danger");
        return;
      }
    }

    setUploadingScreenshots(true);
    setMessage("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please login to admin dashboard again.");
      }

      const uploadedUrls: string[] = [];

      for (const file of selectedFiles) {
        const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        const filePath = `projects/gallery/${fileName}`;

        const { error } = await supabase.storage
          .from("portfolio-images")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          });

        if (error) throw error;

        const { data } = supabase.storage
          .from("portfolio-images")
          .getPublicUrl(filePath);

        uploadedUrls.push(data.publicUrl);
      }

      setForm((previous) => {
        const existingUrls = previous.screenshots
          .split(/\r?\n/)
          .map((url) => url.trim())
          .filter(Boolean);

        return {
          ...previous,
          screenshots: [...new Set([...existingUrls, ...uploadedUrls])].join("\n"),
        };
      });

      setMessage(`${uploadedUrls.length} screenshot(s) uploaded successfully.`);
      setMessageType("success");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Screenshot upload failed."
      );
      setMessageType("danger");
    } finally {
      setUploadingScreenshots(false);
    }
  }
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, String(value));
    });

    try {
      const result = editing
        ? await updateProject(formData)
        : await createProject(formData);

      setMessage(result.message);
      setMessageType(result.success ? "success" : "danger");

      if (result.success) {
        resetForm();
        router.refresh();
      }
    } catch {
      setMessage("Something went wrong. Please try again.");
      setMessageType("danger");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    setLoading(true);
    setMessage("");

    try {
      const result = await deleteProject(id);

      setMessage(result.message);
      setMessageType(result.success ? "success" : "danger");

      if (result.success) {
        setProjects((previous) =>
          previous.filter((project) => project.id !== id)
        );

        router.refresh();
      }
    } catch {
      setMessage("Unable to delete project.");
      setMessageType("danger");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-fluid py-4 px-3 px-lg-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Projects Management</h2>
          <p className="text-secondary mb-0">
            Manage project content, details, screenshots and publishing.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            resetForm();
            document.getElementById("project-form")?.scrollIntoView({
              behavior: "smooth",
            });
          }}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Add New Project
        </button>
      </div>

      {message && (
        <div className={`alert alert-${messageType} alert-dismissible fade show`}>
          {message}
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage("")}
          ></button>
        </div>
      )}

      {fetchError && (
        <div className="alert alert-danger">
          Could not load projects: {fetchError}
        </div>
      )}

      {/* Statistics */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total Projects", value: projects.length },
          {
            label: "Completed",
            value: projects.filter((p) => p.status === "COMPLETED").length,
          },
          {
            label: "In Progress",
            value: projects.filter((p) => p.status === "IN_PROGRESS").length,
          },
          {
            label: "Featured",
            value: projects.filter((p) => p.featured).length,
          },
          {
            label: "Published",
            value: projects.filter(
              (p) => (p.visibility || "PUBLISHED") === "PUBLISHED"
            ).length,
          },
          {
            label: "Drafts",
            value: projects.filter((p) => p.visibility === "DRAFT").length,
          },
        ].map((item) => (
          <div className="col-12 col-sm-6 col-xl-2" key={item.label}>
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <p className="text-secondary mb-1">{item.label}</p>
                <h3 className="fw-bold mb-0">{item.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Project Form */}
      <div className="card border-0 shadow-sm mb-4" id="project-form">
        <div className="card-header bg-white py-3">
          <h5 className="fw-bold mb-0">
            <i
              className={`bi ${
                editing ? "bi-pencil-square" : "bi-plus-circle"
              } me-2`}
            ></i>
            {editing ? "Edit Project" : "Add New Project"}
          </h5>
        </div>

        <div className="card-body p-3 p-lg-4">
          <form onSubmit={handleSubmit}>
            {/* Basic Information */}
            <h6 className="fw-bold mb-3">
              <i className="bi bi-info-circle me-2"></i>
              Basic Information
            </h6>

            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">
                  Project Title *
                </label>
                <input
                  className="form-control"
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  placeholder="My Portfolio Website"
                  required
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">Slug</label>
                <input
                  className="form-control"
                  name="slug"
                  value={form.slug}
                  onChange={updateField}
                  placeholder="my-portfolio-website"
                />
                <small className="text-secondary">
                  Leave empty to generate from project title.
                </small>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">Category *</label>
                <select
                  className="form-select"
                  name="category"
                  value={form.category}
                  onChange={updateField}
                  required
                >
                  <option>Web Development</option>
                  <option>Artificial Intelligence</option>
                  <option>Machine Learning</option>
                  <option>Data Science</option>
                  <option>Deep Learning</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">Project Status</label>
                <select
                  className="form-select"
                  name="status"
                  value={form.status}
                  onChange={updateField}
                >
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="TESTING">Testing</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="PLANNED">Planned</option>
                </select>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">
                  Publishing Visibility
                </label>
                <select
                  className="form-select"
                  name="visibility"
                  value={form.visibility}
                  onChange={updateField}
                >
                  <option value="DRAFT">Draft - Hidden from public</option>
                  <option value="PUBLISHED">Published - Visible publicly</option>
                </select>
                <small className="text-secondary">
                  Draft projects will not appear on the public portfolio.
                </small>
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">Sort Order</label>
                <input
                  className="form-control"
                  type="number"
                  name="sort_order"
                  value={form.sort_order}
                  onChange={updateField}
                />
                <small className="text-secondary">
                  Lower numbers appear first.
                </small>
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Short Description *
                </label>
                <textarea
                  className="form-control"
                  rows={3}
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="A short description shown on the project card..."
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Project Overview
                </label>
                <textarea
                  className="form-control"
                  rows={4}
                  name="overview"
                  value={form.overview}
                  onChange={updateField}
                  placeholder="Explain the project, its background and overall purpose..."
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Technologies
                </label>
                <textarea
                  className="form-control"
                  rows={2}
                  name="technologies"
                  value={form.technologies}
                  onChange={updateField}
                  placeholder="React, Next.js, Python, TensorFlow"
                />
                <small className="text-secondary">
                  Separate technologies with commas.
                </small>
              </div>
            </div>

            <hr className="my-4" />

            {/* Detailed Information */}
            <h6 className="fw-bold mb-3">
              <i className="bi bi-file-text me-2"></i>
              Complete Project Details
            </h6>

            <div className="row g-3">
              <div className="col-12">
                <label className="form-label fw-semibold">
                  Problem Statement
                </label>
                <textarea
                  className="form-control"
                  rows={4}
                  name="problem_statement"
                  value={form.problem_statement}
                  onChange={updateField}
                  placeholder="What problem does this project solve?"
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Solution</label>
                <textarea
                  className="form-control"
                  rows={4}
                  name="solution"
                  value={form.solution}
                  onChange={updateField}
                  placeholder="How does your project solve this problem?"
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">Key Features</label>
                <textarea
                  className="form-control"
                  rows={5}
                  name="key_features"
                  value={form.key_features}
                  onChange={updateField}
                  placeholder={"User authentication\nDashboard\nAI-powered analysis\nReports"}
                />
                <small className="text-secondary">
                  Enter one feature per line.
                </small>
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">How It Works</label>
                <textarea
                  className="form-control"
                  rows={4}
                  name="how_it_works"
                  value={form.how_it_works}
                  onChange={updateField}
                  placeholder="Explain the workflow and system process..."
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">How to Use</label>
                <textarea
                  className="form-control"
                  rows={4}
                  name="how_to_use"
                  value={form.how_to_use}
                  onChange={updateField}
                  placeholder="Explain how users can use the project..."
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Installation Guide
                </label>
                <textarea
                  className="form-control"
                  rows={6}
                  name="installation_guide"
                  value={form.installation_guide}
                  onChange={updateField}
                  placeholder={"git clone https://github.com/username/project\ncd project\nnpm install\nnpm run dev"}
                />
                <small className="text-secondary">
                  You can enter installation commands and instructions.
                </small>
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Future Improvements
                </label>
                <textarea
                  className="form-control"
                  rows={4}
                  name="future_improvements"
                  value={form.future_improvements}
                  onChange={updateField}
                  placeholder="What features or improvements are planned?"
                />
              </div>

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Screenshots Gallery URLs
                </label>
                <textarea
                  className="form-control"
                  rows={5}
                  name="screenshots"
                  value={form.screenshots}
                  onChange={updateField}
                  placeholder={"https://example.com/screenshot-1.png\nhttps://example.com/screenshot-2.png"}
                />
                <small className="text-secondary d-block">
                  Enter one publicly accessible image URL per line, or upload images below.
                </small>

                <div className="project-gallery-upload-panel mt-3">
                  <label className="form-label fw-semibold">
                    <i className="bi bi-cloud-arrow-up me-2"></i>
                    Upload Screenshots
                  </label>

                  <input
                    className="form-control"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    disabled={uploadingScreenshots}
                    onChange={(e) => {
                      void handleScreenshotUpload(e.target.files);
                      e.target.value = "";
                    }}
                  />

                  <small className="text-secondary d-block mt-2">
                    Select up to 10 images at once. JPG, PNG or WebP, maximum 5MB each.
                    Images are uploaded to your portfolio-images storage bucket.
                  </small>

                  {uploadingScreenshots && (
                    <div className="small text-primary mt-3">
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Uploading screenshots...
                    </div>
                  )}
                </div>

                {form.screenshots.split(/\r?\n/).map((url) => url.trim()).filter(Boolean).length > 0 && (
                  <div className="project-gallery-preview mt-4">
                    <div className="fw-semibold small mb-3">
                      Gallery Preview ({form.screenshots.split(/\r?\n/).map((url) => url.trim()).filter(Boolean).length})
                    </div>

                    <div className="project-gallery-preview-grid">
                      {form.screenshots.split(/\r?\n/).map((url) => url.trim()).filter(Boolean).map((url, index) => (
                        <div className="project-gallery-preview-item" key={`${index}-${url}`}>
                          <img src={url} alt={`Screenshot ${index + 1}`} />
                          <div className="project-gallery-preview-footer">
                            <span>Screenshot {index + 1}</span>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              title="Remove screenshot"
                              aria-label={`Remove screenshot ${index + 1}`}
                              onClick={() => {
                                const urls = form.screenshots
                                  .split(/\r?\n/)
                                  .map((item) => item.trim())
                                  .filter(Boolean);

                                setForm((previous) => ({
                                  ...previous,
                                  screenshots: urls
                                    .filter((_, itemIndex) => itemIndex !== index)
                                    .join("\n"),
                                }));
                              }}
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <hr className="my-4" />

            {/* Media and Links */}
            <h6 className="fw-bold mb-3">
              <i className="bi bi-images me-2"></i>
              Project Media and Links
            </h6>

            <div className="row g-3">
              <div className="col-12">
                <label className="form-label fw-semibold">
                  Project Cover Image
                </label>

                <input
                  className="form-control"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];

                    if (file) {
                      setSelectedImage(file);
                      setImagePreview(URL.createObjectURL(file));
                    }
                  }}
                />

                <small className="text-secondary">
                  JPG, PNG or WebP. Maximum size 5MB.
                </small>

                {imagePreview && (
                  <div className="mt-3">
                    <img
                      src={imagePreview}
                      alt="Project preview"
                      style={{
                        width: "240px",
                        height: "150px",
                        objectFit: "cover",
                        borderRadius: "10px",
                      }}
                    />
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-outline-primary mt-3"
                  onClick={handleImageUpload}
                  disabled={!selectedImage || uploadingImage}
                >
                  {uploadingImage ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Uploading...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-cloud-upload me-2"></i>
                      Upload Image
                    </>
                  )}
                </button>

                {form.image_url && (
                  <div className="text-success small mt-2">
                    <i className="bi bi-check-circle me-1"></i>
                    Cover image URL is ready.
                  </div>
                )}
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">GitHub URL</label>
                <input
                  className="form-control"
                  type="url"
                  name="github_url"
                  value={form.github_url}
                  onChange={updateField}
                  placeholder="https://github.com/username/project"
                />
              </div>

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">Live Demo URL</label>
                <input
                  className="form-control"
                  type="url"
                  name="live_url"
                  value={form.live_url}
                  onChange={updateField}
                  placeholder="https://your-project.com"
                />
              </div>
            </div>

            <hr className="my-4" />

            {/* Featured */}
            <div className="form-check">
              <input
                className="form-check-input"
                type="checkbox"
                id="featured"
                name="featured"
                checked={form.featured}
                onChange={updateField}
              />
              <label
                className="form-check-label fw-semibold"
                htmlFor="featured"
              >
                Featured Project
              </label>
            </div>

            <div className="d-flex flex-wrap gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || uploadingImage}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg me-2"></i>
                    {editing ? "Update Project" : "Save Project"}
                  </>
                )}
              </button>

              {editing && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={resetForm}
                  disabled={loading}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* Projects List */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3">
          <h5 className="fw-bold mb-0">
            All Projects ({filteredProjects.length})
          </h5>
        </div>

        <div className="card-body border-bottom">
          <div className="row g-2">
            <div className="col-12 col-md-6">
              <input
                className="form-control"
                placeholder="Search by project title or slug..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-2">
              <select
                className="form-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-12 col-md-2">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                <option value="COMPLETED">Completed</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="TESTING">Testing</option>
                <option value="PLANNED">Planned</option>
              </select>
            </div>

            <div className="col-12 col-md-2">
              <select
                className="form-select"
                value={visibilityFilter}
                onChange={(e) => setVisibilityFilter(e.target.value)}
              >
                <option value="ALL">All Visibility</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-3">Project</th>
                <th>Category</th>
                <th>Status</th>
                <th>Visibility</th>
                <th>Featured</th>
                <th>Technologies</th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProjects.map((project) => {
                const visibility = project.visibility || "PUBLISHED";

                return (
                  <tr key={project.id}>
                    <td className="ps-3">
                      <div className="d-flex align-items-center gap-2">
                        {project.image_url ? (
                          <img
                            src={project.image_url}
                            alt={project.title}
                            width="48"
                            height="42"
                            style={{
                              objectFit: "cover",
                              borderRadius: "6px",
                            }}
                          />
                        ) : (
                          <div
                            className="bg-light rounded d-flex align-items-center justify-content-center"
                            style={{ width: 48, height: 42 }}
                          >
                            <i className="bi bi-image text-secondary"></i>
                          </div>
                        )}

                        <div>
                          <div className="fw-semibold">{project.title}</div>
                          <small className="text-secondary">
                            {project.slug}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="badge text-bg-light">
                        {project.category}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          project.status === "COMPLETED"
                            ? "text-bg-success"
                            : project.status === "TESTING"
                              ? "text-bg-info"
                              : project.status === "PLANNED"
                                ? "text-bg-secondary"
                                : "text-bg-warning"
                        }`}
                      >
                        {(project.status || "IN_PROGRESS").replace("_", " ")}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          visibility === "PUBLISHED"
                            ? "text-bg-success"
                            : "text-bg-secondary"
                        }`}
                      >
                        {visibility}
                      </span>
                    </td>

                    <td>
                      {project.featured ? (
                        <span className="badge text-bg-primary">Featured</span>
                      ) : (
                        <span className="text-secondary">No</span>
                      )}
                    </td>

                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        {(project.technologies || []).slice(0, 3).map((tech) => (
                          <span className="badge text-bg-light" key={tech}>
                            {tech}
                          </span>
                        ))}

                        {(project.technologies || []).length > 3 && (
                          <span className="badge text-bg-secondary">
                            +{(project.technologies || []).length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="text-end pe-3">
                      <div className="d-flex justify-content-end gap-2">
                        {visibility === "PUBLISHED" && (
                          <a
                            className="btn btn-sm btn-outline-success"
                            href={`/projects/${encodeURIComponent(project.slug)}`}
                            target="_blank"
                            rel="noreferrer"
                            title="View public details page"
                          >
                            <i className="bi bi-eye"></i>
                          </a>
                        )}

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-primary"
                          title="Edit project"
                          onClick={() => editProject(project)}
                          disabled={loading}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          title="Delete project"
                          onClick={() => handleDelete(project.id)}
                          disabled={loading}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProjects.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-5 text-secondary">
                    <i className="bi bi-folder2-open fs-2 d-block mb-2"></i>
                    No projects found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}