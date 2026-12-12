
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
  technologies: string[] | null;
  image_url: string | null;
  github_url: string | null;
  live_url: string | null;
  status: string | null;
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
  technologies: "",
  image_url: "",
  github_url: "",
  live_url: "",
  status: "IN_PROGRESS",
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

const [selectedImage, setSelectedImage] = useState<File | null>(null);
const [imagePreview, setImagePreview] = useState("");
const [uploadingImage, setUploadingImage] = useState(false);

  const [projects, setProjects] = useState(initialProjects);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setProjects(initialProjects);
  }, [initialProjects]);

  const categories = Array.from(
    new Set(projects.map((project) => project.category))
  );

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch = project.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        categoryFilter === "ALL" ||
        project.category === categoryFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        project.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [projects, search, categoryFilter, statusFilter]);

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
const { data: { user }, error: authError } =
  await supabase.auth.getUser();

console.log("Logged-in user:", user);
console.log("Auth error:", authError);

if (!user) {
  setMessage("Please login to admin dashboard again.");
  setMessageType("danger");
  return;
}
  setUploadingImage(true);
  setMessage("");

  try {
    const fileExt = selectedImage.name.split(".").pop()?.toLowerCase() || "jpg";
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

  function resetForm() {
    setForm(emptyForm);
    setEditing(false);
  }

  function editProject(project: Project) {
    setForm({
      id: project.id,
      title: project.title,
      slug: project.slug,
      category: project.category,
      description: project.description,
      technologies: (project.technologies || []).join(", "),
      image_url: project.image_url || "",
      github_url: project.github_url || "",
      live_url: project.live_url || "",
      status: project.status || "IN_PROGRESS",
      featured: Boolean(project.featured),
      sort_order: project.sort_order ?? 0,
    });

    setEditing(true);
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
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

      {/* Page Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Projects Management</h2>
          <p className="text-secondary mb-0">
            Create, edit and manage your portfolio projects.
          </p>
        </div>

        <button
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

      {/* Messages */}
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

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Total Projects</p>
              <h3 className="fw-bold mb-0">{projects.length}</h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Completed</p>
              <h3 className="fw-bold mb-0">
                {projects.filter((p) => p.status === "COMPLETED").length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">In Progress</p>
              <h3 className="fw-bold mb-0">
                {projects.filter((p) => p.status === "IN_PROGRESS").length}
              </h3>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <p className="text-secondary mb-1">Featured Projects</p>
              <h3 className="fw-bold mb-0">
                {projects.filter((p) => p.featured).length}
              </h3>
            </div>
          </div>
        </div>

      </div>

      {/* Add / Edit Form */}
      <div className="card border-0 shadow-sm mb-4" id="project-form">

        <div className="card-header bg-white py-3">
          <h5 className="fw-bold mb-0">
            <i className={`bi ${editing ? "bi-pencil-square" : "bi-plus-circle"} me-2`}></i>
            {editing ? "Edit Project" : "Add New Project"}
          </h5>
        </div>

        <div className="card-body p-3 p-lg-4">

          <form onSubmit={handleSubmit}>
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
                <label className="form-label fw-semibold">Status</label>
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

              <div className="col-12">
                <label className="form-label fw-semibold">
                  Description *
                </label>
                <textarea
                  className="form-control"
                  rows={4}
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Describe your project..."
                  required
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

             <div className="col-12">
  <label className="form-label fw-semibold">
    Project Image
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
        alt="Selected project preview"
        style={{
          width: "220px",
          height: "130px",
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
    {uploadingImage ? "Uploading..." : "Upload Image"}
  </button>

  {form.image_url && (
    <div className="text-success small mt-2">
      <i className="bi bi-check-circle me-1"></i>
      Image uploaded successfully.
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

              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold">Sort Order</label>
                <input
                  className="form-control"
                  type="number"
                  name="sort_order"
                  value={form.sort_order}
                  onChange={updateField}
                />
              </div>

              <div className="col-12 col-md-6 d-flex align-items-center">
                <div className="form-check mt-3">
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
              </div>

            </div>

            <div className="d-flex flex-wrap gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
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

        {/* Search and Filters */}
        <div className="card-body border-bottom">
          <div className="row g-2">

            <div className="col-12 col-md-6">
              <input
                className="form-control"
                placeholder="Search projects by title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-12 col-md-3">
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

            <div className="col-12 col-md-3">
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

          </div>
        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">

            <thead className="table-light">
              <tr>
                <th className="ps-3">Project</th>
                <th>Category</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Technologies</th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProjects.map((project) => (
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

                      <button
                        className="btn btn-sm btn-outline-primary"
                        title="Edit project"
                        onClick={() => editProject(project)}
                        disabled={loading}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>

                      <button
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
              ))}

              {filteredProjects.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-secondary">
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


