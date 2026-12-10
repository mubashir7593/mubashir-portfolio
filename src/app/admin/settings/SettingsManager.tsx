
"use client";

import { useState, useTransition } from "react";
import {
  createSetting,
  updateSetting,
  deleteSetting,
} from "./actions";

type Setting = {
  id: string;
  key: string;
  value: string;
  updated_at: string | null;
};

type Props = {
  initialSettings: Setting[];
  fetchError: string;
};

const emptyForm = {
  key: "",
  value: "",
};

export default function SettingsManager({
  initialSettings,
  fetchError,
}: Props) {
  const [settings, setSettings] = useState(initialSettings);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    const formData = new FormData();
    formData.set("key", form.key);
    formData.set("value", form.value);

    startTransition(async () => {
      const result = editingId
        ? await updateSetting(editingId, formData)
        : await createSetting(formData);

      if (!result.success) {
        setMessage(result.error || "Something went wrong.");
        return;
      }

      if (editingId) {
        setSettings((prev) =>
          prev.map((item) =>
            item.id === editingId
              ? {
                  ...item,
                  key: form.key.trim(),
                  value: form.value.trim(),
                  updated_at: new Date().toISOString(),
                }
              : item
          )
        );
        setMessage("Setting updated successfully.");
      } else {
        setMessage("Setting added successfully.");
        window.location.reload();
      }

      setForm(emptyForm);
      setEditingId(null);
    });
  }

  function handleEdit(setting: Setting) {
    setEditingId(setting.id);
    setForm({
      key: setting.key,
      value: setting.value,
    });
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this setting?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteSetting(id);

      if (!result.success) {
        setMessage(result.error || "Unable to delete setting.");
        return;
      }

      setSettings((prev) => prev.filter((item) => item.id !== id));
      setMessage("Setting deleted successfully.");

      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
  }

  return (
    <div className="container-fluid p-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Site Settings</h2>
        <p className="text-secondary mb-0">
          Manage your portfolio website information.
        </p>
      </div>

      {fetchError && (
        <div className="alert alert-danger">{fetchError}</div>
      )}

      {message && (
        <div className="alert alert-info">{message}</div>
      )}

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3">
              <h5 className="mb-0 fw-semibold">
                {editingId ? "Edit Setting" : "Add New Setting"}
              </h5>
            </div>

            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Setting Key
                  </label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. hero_title"
                    value={form.key}
                    onChange={(e) =>
                      setForm({ ...form, key: e.target.value })
                    }
                    required
                  />

                  <small className="text-secondary">
                    Use lowercase letters and underscores.
                  </small>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">
                    Setting Value
                  </label>

                  <textarea
                    className="form-control"
                    rows={5}
                    placeholder="Enter setting value..."
                    value={form.value}
                    onChange={(e) =>
                      setForm({ ...form, value: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isPending}
                  >
                    {isPending
                      ? "Please wait..."
                      : editingId
                        ? "Update Setting"
                        : "Add Setting"}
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

          <div className="alert alert-light border mt-3">
            <strong>Example setting keys:</strong>
            <ul className="mb-0 mt-2">
              <li>site_title</li>
              <li>hero_title</li>
              <li>hero_description</li>
              <li>about_description</li>
              <li>profile_image</li>
              <li>resume_url</li>
              <li>github_url</li>
              <li>linkedin_url</li>
              <li>contact_email</li>
            </ul>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-semibold">All Settings</h5>
              <span className="badge bg-primary">
                {settings.length} Settings
              </span>
            </div>

            <div className="card-body p-0">
              {settings.length === 0 ? (
                <div className="text-center text-secondary py-5">
                  <i className="bi bi-gear fs-1 d-block mb-2"></i>
                  No settings added yet.
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover align-middle mb-0">
                    <thead className="table-light">
                      <tr>
                        <th>Key</th>
                        <th>Value</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {settings.map((setting) => (
                        <tr key={setting.id}>
                          <td>
                            <code>{setting.key}</code>
                          </td>

                          <td style={{ maxWidth: "220px" }}>
                            <span
                              className="d-block text-truncate"
                              title={setting.value}
                            >
                              {setting.value}
                            </span>
                          </td>

                          <td className="text-end text-nowrap">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-primary me-2"
                              onClick={() => handleEdit(setting)}
                              disabled={isPending}
                              title="Edit"
                            >
                              <i className="bi bi-pencil"></i>
                            </button>

                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDelete(setting.id)}
                              disabled={isPending}
                              title="Delete"
                            >
                              <i className="bi bi-trash"></i>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
