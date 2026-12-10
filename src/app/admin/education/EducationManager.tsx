
"use client";

import { useState, useTransition } from "react";
import {
  createEducation,
  updateEducation,
  deleteEducation,
} from "./actions";

type Education = {
  id: string;
  degree: string;
  institution: string;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  current: boolean | null;
  description: string | null;
  sort_order: number | null;
};

type Props = {
  initialEducation: Education[];
  fetchError: string;
};

const emptyForm = {
  degree: "",
  institution: "",
  location: "",
  start_date: "",
  end_date: "",
  current: false,
  description: "",
  sort_order: "0",
};

export default function EducationManager({
  initialEducation,
  fetchError,
}: Props) {
  const [education, setEducation] = useState(initialEducation);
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
        ? await updateEducation(editingId, formData)
        : await createEducation(formData);

      if (!result.success) {
        setMessage(result.error || "Something went wrong.");
        return;
      }

      setMessage(
        editingId
          ? "Education updated successfully!"
          : "Education added successfully!"
      );

      setForm(emptyForm);
      setEditingId(null);

      if (!editingId) {
        window.location.reload();
      } else {
        window.location.reload();
      }
    });
  }

  function handleEdit(item: Education) {
    setEditingId(item.id);

    setForm({
      degree: item.degree,
      institution: item.institution,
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
    if (!confirm("Are you sure you want to delete this education record?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteEducation(id);

      if (!result.success) {
        setMessage(result.error || "Unable to delete education.");
        return;
      }

      setEducation((prev) => prev.filter((item) => item.id !== id));
      setMessage("Education deleted successfully!");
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
          <h2 className="fw-bold mb-1">Education Management</h2>
          <p className="text-secondary mb-0">
            Manage your academic qualifications and education history.
          </p>
        </div>

        <span className="badge bg-primary fs-6">
          {education.length} Records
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
            {editingId ? "Edit Education" : "Add Education"}
          </h5>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Degree / Qualification *</label>
                <input
                  className="form-control"
                  placeholder="e.g. BS Computer Science"
                  value={form.degree}
                  onChange={(e) =>
                    setForm({ ...form, degree: e.target.value })
                  }
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Institution *</label>
                <input
                  className="form-control"
                  placeholder="University / College name"
                  value={form.institution}
                  onChange={(e) =>
                    setForm({ ...form, institution: e.target.value })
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
                  placeholder="e.g. 2024"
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
                  placeholder="e.g. 2028"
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
                    id="educationCurrent"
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
                    htmlFor="educationCurrent"
                  >
                    I am currently studying here
                  </label>
                </div>
              </div>

              <div className="col-12">
                <label className="form-label">Description</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Describe your education, achievements or relevant details..."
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
                    ? "Update Education"
                    : "Add Education"}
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
          <h5 className="mb-0 fw-semibold">Education History</h5>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Degree</th>
                <th>Institution</th>
                <th>Duration</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {education.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-5 text-secondary">
                    No education records added yet.
                  </td>
                </tr>
              ) : (
                education.map((item) => (
                  <tr key={item.id}>
                    <td className="fw-semibold">{item.degree}</td>
                    <td>
                      <div>{item.institution}</div>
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
                          item.current
                            ? "bg-success"
                            : "bg-secondary"
                        }`}
                      >
                        {item.current ? "Currently Studying" : "Completed"}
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
