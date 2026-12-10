
"use client";

import { useState, useTransition } from "react";
import {
  createSkill,
  updateSkill,
  deleteSkill,
} from "./actions";

type Skill = {
  id: string;
  name: string;
  category: string;
  level: string | null;
  sort_order: number | null;
};

type Props = {
  initialSkills: Skill[];
  fetchError: string;
};

const emptyForm = {
  name: "",
  category: "",
  level: "",
  sort_order: "0",
};

export default function SkillsManager({
  initialSkills,
  fetchError,
}: Props) {
  const [skills, setSkills] = useState(initialSkills);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    const formData = new FormData();
    formData.set("name", form.name);
    formData.set("category", form.category);
    formData.set("level", form.level);
    formData.set("sort_order", form.sort_order);

    startTransition(async () => {
      const result = editingId
        ? await updateSkill(editingId, formData)
        : await createSkill(formData);

      if (!result.success) {
        setMessage(result.error || "Something went wrong.");
        return;
      }

      if (editingId) {
        setSkills((prev) =>
          prev.map((skill) =>
            skill.id === editingId
              ? { ...skill, ...form, sort_order: Number(form.sort_order) }
              : skill
          )
        );
        setMessage("Skill updated successfully!");
      } else {
        setMessage("Skill added successfully! Refreshing the list...");
      }

      setForm(emptyForm);
      setEditingId(null);

      if (!editingId) {
        window.location.reload();
      }
    });
  }

  function handleEdit(skill: Skill) {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      level: skill.level || "",
      sort_order: String(skill.sort_order ?? 0),
    });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this skill?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteSkill(id);

      if (!result.success) {
        setMessage(result.error || "Unable to delete skill.");
        return;
      }

      setSkills((prev) => prev.filter((skill) => skill.id !== id));
      setMessage("Skill deleted successfully!");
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
          <h2 className="fw-bold mb-1">Skills Management</h2>
          <p className="text-secondary mb-0">
            Manage your technical and professional skills.
          </p>
        </div>

        <span className="badge bg-primary fs-6">
          {skills.length} Skills
        </span>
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
          <h5 className="mb-0 fw-semibold">
            {editingId ? "Edit Skill" : "Add New Skill"}
          </h5>
        </div>

        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">Skill Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Python"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">Category *</label>
                <select
                  className="form-select"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                  required
                >
                  <option value="">Select Category</option>
                  <option value="AI & Machine Learning">AI & Machine Learning</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Web Development">Web Development</option>
                  <option value="Programming">Programming</option>
                  <option value="Tools & Technologies">Tools & Technologies</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">Skill Level</label>
                <select
                  className="form-select"
                  value={form.level}
                  onChange={(e) =>
                    setForm({ ...form, level: e.target.value })
                  }
                >
                  <option value="">Select Level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Expert">Expert</option>
                </select>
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
                    ? "Update Skill"
                    : "Add Skill"}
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
          <h5 className="mb-0 fw-semibold">All Skills</h5>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Skill</th>
                <th>Category</th>
                <th>Level</th>
                <th>Order</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {skills.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-5 text-secondary">
                    No skills added yet.
                  </td>
                </tr>
              ) : (
                skills.map((skill) => (
                  <tr key={skill.id}>
                    <td className="fw-semibold">{skill.name}</td>
                    <td>{skill.category}</td>
                    <td>
                      <span className="badge bg-light text-dark border">
                        {skill.level || "Not specified"}
                      </span>
                    </td>
                    <td>{skill.sort_order ?? 0}</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => handleEdit(skill)}
                        disabled={isPending}
                        type="button"
                      >
                        <i className="bi bi-pencil-square"></i>
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(skill.id)}
                        disabled={isPending}
                        type="button"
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
