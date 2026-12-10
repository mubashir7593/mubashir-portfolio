
"use client";

import { useState, useTransition } from "react";
import {
  createExperience,
  updateExperience,
  deleteExperience,
} from "./actions";

type Experience = {
  id: string;
  role: string;
  company: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  current: boolean | null;
  description: string | null;
  sort_order: number | null;
};

type Props = {
  initialExperience: Experience[];
  fetchError: string;
};

const emptyForm = {
  role: "",
  company: "",
  location: "",
  start_date: "",
  end_date: "",
  current: false,
  description: "",
  sort_order: "0",
};

export default function ExperienceManager({
  initialExperience,
  fetchError,
}: Props) {
  const [experience, setExperience] = useState(initialExperience);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.set(key, String(value));
    });

    startTransition(async () => {
      const result = editingId
        ? await updateExperience(editingId, formData)
        : await createExperience(formData);

      if (!result.success) {
        setMessage(result.error || "Something went wrong.");
        return;
      }

      setMessage(
        editingId
          ? "Experience updated successfully!"
          : "Experience added successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);
      window.location.reload();
    });
  }

  function handleEdit(item: Experience) {
    setEditingId(item.id);

    setForm({
      role: item.role,
      company: item.company,
      location: item.location || "",
      start_date: item.start_date || "",
      end_date: item.end_date || "",
      current: Boolean(item.current),
      description: item.description || "",
      sort_order: String(item.sort_order ?? 0),
    });

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this experience?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteExperience(id);

      if (!result.success) {
        setMessage(result.error || "Unable to delete experience.");
        return;
      }

      setExperience((prev) => prev.filter((item) => item.id !== id));
      setMessage("Experience deleted successfully!");
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  }

  return (
    <div className="container-fluid p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Experience Management</h2>
          <p className="text-secondary mb-0">
            Manage your professional experience and internships.
          </p>
        </div>

        <span className="badge bg-primary fs-6">
          {experience.length} Records
        </span>
      </div>

      {fetchError && (
        <div className="alert alert-danger">{fetchError}</div>
      )}

      {message && (
        <div className="alert alert-info">{message}</div>
      )}

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white py-3">
          <h5 className="mb-0 fw-semibold">
            {editingId ? "Edit Experience" : "Add Experience"}
          </h5>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Job Title / Role *</label>
                <input
                  className="form-control"
                  placeholder="e.g. Frontend Developer"
                  value={form.role}
                  onChange={(e) =>
                    setForm({ ...form, role: e.target.value })
                  }
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Company Name *</label>
                <input
                  className="form-control"
                  placeholder="e.g. ABC Technologies"
                  value={form.company}
                  onChange={(e) =>
                    setForm({ ...form, company: e.target.value })
                  }
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Location</label>
                <input
                  className="form-control"
                  placeholder="e.g. Lahore, Pakistan"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Display Order</label>
                <input
                  type="number"
                  className="form-control"
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm({ ...form, sort_order: e.target.value })
                  }
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Start Date</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. January 2025"
                  value={form.start_date}
                  onChange={(e) =>
                    setForm({ ...form, start_date: e.target.value })
                  }
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">End Date</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. December 2025"
                  value={form.end_date}
                  onChange={(e) =>
                    setForm({ ...form, end_date: e.target.value })
                  }
                  disabled={form.current}
                />
              </div>

              <div className="col-12">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="experienceCurrent"
                    checked={form.current}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        current: e.target.checked,
                        end_date: e.target.checked ? "" : form.end_date,
                      })
                    }
                  />

                  <label
                    className="form-check-label"
                    htmlFor="experienceCurrent"
                  >
                    I am currently working here
                  </label>
                </div>
              </div>

              <div className="col-12">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Describe your responsibilities, achievements and work..."
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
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
                    ? "Update Experience"
                    : "Add Experience"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={cancelEdit}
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
          <h5 className="mb-0 fw-semibold">Work Experience</h5>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Role</th>
                <th>Company</th>
                <th>Duration</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {experience.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-5 text-secondary">
                    No experience records added yet.
                  </td>
                </tr>
              ) : (
                experience.map((item) => (
                  <tr key={item.id}>
                    <td className="fw-semibold">{item.role}</td>

                    <td>
                      <div>{item.company}</div>
                      <small className="text-secondary">
                        {item.location || "Location not specified"}
                      </small>
                    </td>

                    <td>
                      {item.start_date || "—"} –{" "}
                      {item.current ? "Present" : item.end_date || "—"}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          item.current ? "bg-success" : "bg-secondary"
                        }`}
                      >
                        {item.current ? "Currently Working" : "Previous"}
                      </span>
                    </td>

                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleEdit(item)}
                        disabled={isPending}
                      >
                        <i className="bi bi-pencil-square"></i>
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(item.id)}
                        disabled={isPending}
                      >
                        <i className="bi bi-trash"></i>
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
