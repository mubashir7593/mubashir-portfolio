"use client";

import { useState, useTransition } from "react";
import {
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "./actions";

type Testimonial = {
  id: string;
  client_name: string;
  client_role: string | null;
  company: string | null;
  content: string;
  rating: number;
  avatar_url: string | null;
  visibility: "PUBLISHED" | "DRAFT";
  sort_order: number;
  created_at: string;
};

type Props = {
  initialTestimonials: Testimonial[];
  fetchError: string;
};

const emptyForm = {
  client_name: "",
  client_role: "",
  company: "",
  content: "",
  rating: "5",
  avatar_url: "",
  visibility: "DRAFT",
  sort_order: "0",
};

export default function TestimonialsManager({
  initialTestimonials,
  fetchError,
}: Props) {
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const publishedCount = testimonials.filter(
    (item) => item.visibility === "PUBLISHED"
  ).length;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.set(key, value);
    });

    startTransition(async () => {
      const result = editingId
        ? await updateTestimonial(editingId, formData)
        : await createTestimonial(formData);

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setMessage(result.message);
      window.location.reload();
    });
  }

  function handleEdit(item: Testimonial) {
    setEditingId(item.id);
    setForm({
      client_name: item.client_name,
      client_role: item.client_role || "",
      company: item.company || "",
      content: item.content,
      rating: String(item.rating),
      avatar_url: item.avatar_url || "",
      visibility: item.visibility,
      sort_order: String(item.sort_order ?? 0),
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id: string, clientName: string) {
    if (!confirm(`Delete testimonial from ${clientName}? This cannot be undone.`)) {
      return;
    }

    startTransition(async () => {
      const result = await deleteTestimonial(id);

      if (!result.success) {
        setMessage(result.message);
        return;
      }

      setTestimonials((previous) =>
        previous.filter((item) => item.id !== id)
      );
      setMessage(result.message);
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  }

  function updateField(field: keyof typeof emptyForm, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  return (
    <div className="container-fluid p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">Testimonials Management</h2>
          <p className="text-secondary mb-0">
            Manage client feedback displayed on your portfolio.
          </p>
        </div>

        <div className="d-flex gap-2 flex-wrap">
          <span className="badge bg-primary fs-6">
            {testimonials.length} Total
          </span>
          <span className="badge bg-success fs-6">
            {publishedCount} Published
          </span>
          <span className="badge bg-secondary fs-6">
            {testimonials.length - publishedCount} Drafts
          </span>
        </div>
      </div>

      {fetchError && (
        <div className="alert alert-danger">{fetchError}</div>
      )}

      {message && (
        <div className="alert alert-info" role="alert">
          {message}
        </div>
      )}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white py-3">
          <h5 className="fw-semibold mb-0">
            {editingId ? "Edit Testimonial" : "Add New Testimonial"}
          </h5>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Client Name *</label>
                <input
                  className="form-control"
                  value={form.client_name}
                  onChange={(e) => updateField("client_name", e.target.value)}
                  required
                  maxLength={120}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Client Role</label>
                <input
                  className="form-control"
                  placeholder="e.g. Project Manager"
                  value={form.client_role}
                  onChange={(e) => updateField("client_role", e.target.value)}
                  maxLength={120}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Company</label>
                <input
                  className="form-control"
                  placeholder="Company or organization"
                  value={form.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  maxLength={120}
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Avatar Image URL</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://example.com/avatar.jpg"
                  value={form.avatar_url}
                  onChange={(e) => updateField("avatar_url", e.target.value)}
                />
              </div>

              <div className="col-12">
                <label className="form-label">Testimonial *</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Write the client's feedback..."
                  value={form.content}
                  onChange={(e) => updateField("content", e.target.value)}
                  required
                  maxLength={2000}
                />
                <small className="text-secondary">
                  {form.content.length}/2000 characters
                </small>
              </div>

              <div className="col-md-4">
                <label className="form-label">Rating</label>
                <select
                  className="form-select"
                  value={form.rating}
                  onChange={(e) => updateField("rating", e.target.value)}
                >
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label">Visibility</label>
                <select
                  className="form-select"
                  value={form.visibility}
                  onChange={(e) => updateField("visibility", e.target.value)}
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </div>

              <div className="col-md-4">
                <label className="form-label">Display Order</label>
                <input
                  type="number"
                  className="form-control"
                  value={form.sort_order}
                  onChange={(e) => updateField("sort_order", e.target.value)}
                />
              </div>
            </div>

            <div className="d-flex gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isPending}
              >
                {isPending
                  ? "Saving..."
                  : editingId
                    ? "Update Testimonial"
                    : "Add Testimonial"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={cancelEdit}
                  disabled={isPending}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3">
          <h5 className="fw-semibold mb-0">All Testimonials</h5>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Client</th>
                <th>Feedback</th>
                <th>Rating</th>
                <th>Visibility</th>
                <th>Order</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {testimonials.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-secondary">
                    No testimonials added yet.
                  </td>
                </tr>
              ) : (
                testimonials.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {item.avatar_url ? (
                          <img
                            src={item.avatar_url}
                            alt=""
                            width={38}
                            height={38}
                            className="rounded-circle"
                            style={{ objectFit: "cover" }}
                          />
                        ) : (
                          <span className="testimonial-admin-avatar">
                            {item.client_name.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <div>
                          <div className="fw-semibold">{item.client_name}</div>
                          <small className="text-secondary">
                            {[item.client_role, item.company]
                              .filter(Boolean)
                              .join(" · ") || "Client"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td style={{ minWidth: 220, maxWidth: 340 }}>
                      <span className="text-secondary">
                        {item.content.length > 110
                          ? `${item.content.slice(0, 110)}...`
                          : item.content}
                      </span>
                    </td>

                    <td>
                      <span className="text-warning">
                        {"★".repeat(item.rating)}
                      </span>
                      <span className="text-secondary">
                        {"☆".repeat(5 - item.rating)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          item.visibility === "PUBLISHED"
                            ? "bg-success"
                            : "bg-secondary"
                        }`}
                      >
                        {item.visibility}
                      </span>
                    </td>

                    <td>{item.sort_order ?? 0}</td>

                    <td className="text-end text-nowrap">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleEdit(item)}
                        disabled={isPending}
                        aria-label={`Edit ${item.client_name}`}
                      >
                        <i className="bi bi-pencil-square" />
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(item.id, item.client_name)}
                        disabled={isPending}
                        aria-label={`Delete ${item.client_name}`}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
