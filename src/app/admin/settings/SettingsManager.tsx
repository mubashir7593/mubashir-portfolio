
"use client";
import MediaUploader from "./MediaUploader";
import QuickSettings from "./QuickSettings";
import { useMemo, useState, useTransition } from "react";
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

const settingGroups = [
  {
    title: "General",
    description: "Basic website information and identity.",
    icon: "bi-globe",
    keys: ["site_name", "site_title", "site_description", "site_logo", "location"],
  },
  {
    title: "Hero & About",
    description: "Manage your homepage introduction and profile.",
    icon: "bi-person",
    keys: [
      "hero_title",
      "hero_description",
      "about_description",
      "profile_image",
      "resume_url",
    ],
  },
  {
    title: "Contact",
    description: "Your public contact information.",
    icon: "bi-envelope",
    keys: ["contact_email", "contact_phone", "contact_location"],
  },
  {
    title: "Social Media",
    description: "Links to your professional and social profiles.",
    icon: "bi-share",
    keys: [
      "github_url",
      "linkedin_url",
      "facebook_url",
      "instagram_url",
      "twitter_url",
      "youtube_url",
    ],
  },
  {
    title: "Navigation",
    description: "Custom labels for your website navigation.",
    icon: "bi-list",
    keys: [
      "nav_home_label",
      "nav_about_label",
      "nav_skills_label",
      "nav_projects_label",
      "nav_contact_label",
      "nav_education_label",
"nav_experience_label",
    ],
  },

{
  title: "Footer",
  description: "Manage the information displayed in your footer.",
  icon: "bi-layout-text-window-reverse",
  keys: ["footer_description", "footer_copyright"],
},
{
  title: "SEO",
  description: "Search engine information for your website.",
  icon: "bi-search",
  keys: ["meta_title", "meta_description", "meta_keywords"],
},
];

function getGroup(key: string) {
  return (
    settingGroups.find((group) => group.keys.includes(key))?.title ||
    "Other Settings"
  );
}

function formatKey(key: string) {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function SettingsManager({
  initialSettings,
  fetchError,
}: Props) {
  const [settings, setSettings] = useState(initialSettings);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [isPending, startTransition] = useTransition();

  const categories = [
    "All",
    ...settingGroups.map((group) => group.title),
    "Other Settings",
  ];

  const filteredSettings = useMemo(() => {
    return settings.filter((setting) => {
      const matchesSearch =
        setting.key.toLowerCase().includes(search.toLowerCase()) ||
        setting.value.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "All" ||
        getGroup(setting.key) === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [settings, search, activeCategory]);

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

  function selectSuggestedKey(key: string) {
    setForm({ key, value: "" });
    setEditingId(null);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="settings-page container-fluid p-3 p-lg-4">

      {/* Page Header */}
      <div className="settings-page-header mb-4">
        <div>
          <span className="settings-eyebrow">WEBSITE CONTROL CENTER</span>
          <h2>Site Settings</h2>
          <p>Manage your portfolio identity, content and website preferences.</p>
        </div>

        <div className="settings-total">
          <strong>{settings.length}</strong>
          <span>Total Settings</span>
        </div>
      </div>

      {fetchError && (
        <div className="alert alert-danger">{fetchError}</div>
      )}

      {message && (
        <div className="alert alert-info d-flex justify-content-between align-items-center">
          <span>{message}</span>
          <button
            type="button"
            className="btn-close"
            onClick={() => setMessage("")}
          />
        </div>
      )}

      <QuickSettings initialSettings={settings} />

      <details className="settings-advanced-details">
        <summary className="settings-advanced-summary">
          <span>
            <i className="bi bi-tools me-2"></i>
            Advanced Settings &amp; Database Tools
          </span>
          <span className="settings-advanced-hint">Custom settings, media and database records</span>
          <i className="bi bi-chevron-down settings-advanced-chevron"></i>
        </summary>
        <div className="settings-advanced-content">
      <div className="row g-4">

        {/* Left Column */}
        <div className="col-xl-4">

          {/* Add / Edit Form */}
          <div className="settings-panel">
            <div className="settings-panel-header">
              <div>
                <span className="settings-eyebrow">
                  CONFIGURATION
                </span>
                <h5>{editingId ? "Edit Setting" : "Add New Setting"}</h5>
              </div>
              <i className="bi bi-sliders2 settings-panel-icon" />
            </div>

            <div className="settings-panel-body">
              <form onSubmit={handleSubmit}>

                <div className="mb-3">
                  <label className="form-label">Setting Key</label>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. hero_title"
                    value={form.key}
                    onChange={(e) =>
                      setForm({ ...form, key: e.target.value })
                    }
                    pattern="[a-z0-9_]+"
                    title="Use lowercase letters, numbers and underscores only."
                    required
                  />

                  <small className="settings-help">
                    Use lowercase letters and underscores.
                  </small>
                </div>

                <div className="mb-4">
                  <label className="form-label">Setting Value</label>

                  <textarea
                    className="form-control"
                    rows={5}
                    placeholder="Enter your setting value..."
                    value={form.value}
                    onChange={(e) =>
                      setForm({ ...form, value: e.target.value })
                    }
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn settings-save-btn w-100"
                  disabled={isPending}
                >
                  {isPending
                    ? "Please wait..."
                    : editingId
                      ? "Update Setting"
                      : "Save Setting"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary w-100 mt-2"
                    onClick={cancelEdit}
                  >
                    Cancel Editing
                  </button>
                )}
              </form>
            </div>
          </div>

<MediaUploader
  initialProfileImage={
    settings.find((item) => item.key === "profile_image")?.value || ""
  }
  initialResumeUrl={
    settings.find((item) => item.key === "resume_url")?.value || ""
  }
/>

          {/* Suggested Keys */}
          <div className="settings-panel mt-4">
            <div className="settings-panel-header">
              <div>
                <span className="settings-eyebrow">QUICK START</span>
                <h5>Suggested Settings</h5>
              </div>
              <i className="bi bi-lightning-charge settings-panel-icon" />
            </div>

            <div className="settings-panel-body">
              <p className="settings-help mb-3">
                Select a key to quickly start adding a new setting.
              </p>

              {settingGroups.map((group) => (
                <div className="suggested-group" key={group.title}>
                  <strong>{group.title}</strong>

                  <div className="suggested-key-list">
                    {group.keys
                      .filter(
                        (key) => !settings.some((item) => item.key === key)
                      )
                      .slice(0, 4)
                      .map((key) => (
                        <button
                          type="button"
                          key={key}
                          onClick={() => selectSuggestedKey(key)}
                        >
                          + {key}
                        </button>
                      ))}
                  </div>
                </div>
              ))}

            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="col-xl-8">

          <div className="settings-panel">
            <div className="settings-panel-header settings-list-header">
              <div>
                <span className="settings-eyebrow">DATABASE CONTENT</span>
                <h5>Manage Website Settings</h5>
              </div>

              <span className="settings-count">
                {filteredSettings.length} Records
              </span>
            </div>

            <div className="settings-panel-body">

              {/* Search */}
              <div className="settings-search mb-3">
                <i className="bi bi-search" />
                <input
                  type="search"
                  placeholder="Search settings..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Category Filters */}
              <div className="settings-category-list mb-4">
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={activeCategory === category ? "active" : ""}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Settings List */}
              {filteredSettings.length === 0 ? (
                <div className="settings-empty">
                  <i className="bi bi-gear" />
                  <h6>No settings found</h6>
                  <p>Try another search or add a new setting.</p>
                </div>
              ) : (
                <div className="settings-record-list">
                  {filteredSettings.map((setting) => (
                    <div className="settings-record" key={setting.id}>

                      <div className="settings-record-content">
                        <div className="settings-record-top">
                          <code>{setting.key}</code>
                          <span>{getGroup(setting.key)}</span>
                        </div>

                        <strong>{formatKey(setting.key)}</strong>

                        <p title={setting.value}>
                          {setting.value}
                        </p>
                      </div>

                      <div className="settings-record-actions">
                        <button
                          type="button"
                          className="settings-edit-btn"
                          onClick={() => handleEdit(setting)}
                          disabled={isPending}
                          title="Edit setting"
                        >
                          <i className="bi bi-pencil" />
                        </button>

                        <button
                          type="button"
                          className="settings-delete-btn"
                          onClick={() => handleDelete(setting.id)}
                          disabled={isPending}
                          title="Delete setting"
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
        </div>
      </details>
    </div>
  );
}
