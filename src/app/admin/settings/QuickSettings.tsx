"use client";

import { useState, useTransition } from "react";
import { createSetting, updateSetting } from "./actions";

type Setting = {
  id: string;
  key: string;
  value: string;
  updated_at: string | null;
};

type Field = {
  key: string;
  label: string;
  type?: string;
  multiline?: boolean;
  placeholder?: string;
};

type Group = {
  title: string;
  description: string;
  icon: string;
  fields: Field[];
};

const groups: Group[] = [
  {
    title: "General",
    description: "Website name and basic identity.",
    icon: "bi-globe",
    fields: [
      { key: "site_name", label: "Website / Personal Name", placeholder: "Your website name" },
    ],
  },
  {
    title: "Homepage",
    description: "Manage the introduction shown on your homepage.",
    icon: "bi-house-door",
    fields: [
      { key: "hero_title", label: "Hero Title", placeholder: "Hi, I'm Mubashir." },
      { key: "hero_subtitle", label: "Hero Subtitle", placeholder: "Computer Science Student / Web Developer" },
      { key: "hero_description", label: "Hero Description", multiline: true },
    ],
  },
  {
    title: "About",
    description: "Edit your about section and personal introduction.",
    icon: "bi-person",
    fields: [
      { key: "about_description", label: "About Description", multiline: true },
    ],
  },
  {
    title: "Contact",
    description: "Public contact information for visitors.",
    icon: "bi-envelope",
    fields: [
      { key: "contact_email", label: "Contact Email", type: "email", placeholder: "hello@example.com" },
    ],
  },
  {
    title: "Social Media",
    description: "Manage your professional profile links.",
    icon: "bi-share",
    fields: [
      { key: "github_url", label: "GitHub URL", type: "url" },
      { key: "linkedin_url", label: "LinkedIn URL", type: "url" },
      { key: "facebook_url", label: "Facebook URL", type: "url" },
      { key: "instagram_url", label: "Instagram URL", type: "url" },
      { key: "twitter_url", label: "Twitter / X URL", type: "url" },
      { key: "youtube_url", label: "YouTube URL", type: "url" },
    ],
  },
  {
    title: "Navigation",
    description: "Change the labels in your website navigation.",
    icon: "bi-list",
    fields: [
      { key: "nav_home_label", label: "Home" },
      { key: "nav_about_label", label: "About" },
      { key: "nav_skills_label", label: "Skills" },
      { key: "nav_projects_label", label: "Projects" },
      { key: "nav_education_label", label: "Education" },
      { key: "nav_experience_label", label: "Experience" },
      { key: "nav_contact_label", label: "Contact" },
    ],
  },
  {
    title: "Footer",
    description: "Customize the content displayed at the bottom.",
    icon: "bi-layout-text-window-reverse",
    fields: [
      { key: "footer_description", label: "Footer Description", multiline: true },
      { key: "footer_copyright", label: "Footer Copyright", placeholder: "© 2026 All rights reserved." },
    ],
  },
  {
    title: "SEO",
    description: "Store search engine title, description and keywords.",
    icon: "bi-search",
    fields: [
      { key: "meta_title", label: "SEO Meta Title" },
      { key: "meta_description", label: "SEO Meta Description", multiline: true },
      { key: "meta_keywords", label: "SEO Keywords", multiline: true, placeholder: "Web Developer, React, Next.js" },
    ],
  },
];

export default function QuickSettings({
  initialSettings,
}: {
  initialSettings: Setting[];
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialSettings.map((item) => [item.key, item.value]))
  );
  const [activeGroup, setActiveGroup] = useState<string | null>(null);
  const [savingGroup, setSavingGroup] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const selectedGroup = groups.find((group) => group.title === activeGroup);

  function changeValue(key: string, value: string) {
    setValues((previous) => ({ ...previous, [key]: value }));
  }

  function saveGroup(group: Group) {
    setMessage("");
    setError("");
    setSavingGroup(group.title);

    startTransition(async () => {
      let saved = 0;
      let created = false;

      for (const field of group.fields) {
        const value = (values[field.key] || "").trim();
        if (!value) continue;

        const existing = settings.find((item) => item.key === field.key);
        if (existing?.value === value) continue;

        const formData = new FormData();
        formData.set("key", field.key);
        formData.set("value", value);

        const result = existing
          ? await updateSetting(existing.id, formData)
          : await createSetting(formData);

        if (!result.success) {
          setError(`${field.label}: ${result.error || "Unable to save."}`);
          setSavingGroup("");
          return;
        }

        if (existing) {
          const updatedAt = new Date().toISOString();
          setSettings((previous) =>
            previous.map((item) =>
              item.id === existing.id
                ? { ...item, value, updated_at: updatedAt }
                : item
            )
          );
        } else {
          created = true;
        }

        saved++;
      }

      setSavingGroup("");

      if (saved > 0) {
        setMessage(`${group.title}: ${saved} setting(s) saved successfully.`);
        if (created) window.location.reload();
      } else {
        setMessage("No changes to save.");
      }
    });
  }

  return (
    <section className="quick-settings icon-settings">
      <div className="quick-settings-heading">
        <div>
          <span className="settings-eyebrow">WEBSITE CONFIGURATION</span>
          <h4>Website Settings</h4>
          <p>Select a category to view and edit its settings.</p>
        </div>
        <span className="quick-settings-heading-icon">
          <i className="bi bi-sliders" />
        </span>
      </div>

      {message && (
        <div className="alert alert-success py-2" role="status">
          {message}
        </div>
      )}
      {error && (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      )}

      {!selectedGroup ? (
        <div className="icon-settings-grid">
          {groups.map((group) => {
            const configured = group.fields.filter((field) =>
              settings.some((item) => item.key === field.key)
            ).length;

            return (
              <button
                type="button"
                className="icon-settings-card"
                key={group.title}
                onClick={() => {
                  setMessage("");
                  setError("");
                  setActiveGroup(group.title);
                }}
              >
                <span className="icon-settings-card-icon">
                  <i className={`bi ${group.icon}`} />
                </span>
                <span className="icon-settings-card-title">{group.title}</span>
                <span className="icon-settings-card-description">
                  {group.description}
                </span>
                <span className="icon-settings-card-bottom">
                  <span>{configured} / {group.fields.length} configured</span>
                  <i className="bi bi-arrow-right" />
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="icon-settings-editor">
          <div className="icon-settings-editor-heading">
            <button
              type="button"
              className="icon-settings-back"
              onClick={() => {
                setActiveGroup(null);
                setMessage("");
                setError("");
              }}
            >
              <i className="bi bi-arrow-left" /> All Categories
            </button>

            <div className="icon-settings-editor-title">
              <span className="icon-settings-card-icon">
                <i className={`bi ${selectedGroup.icon}`} />
              </span>
              <div>
                <h5>{selectedGroup.title} Settings</h5>
                <p>{selectedGroup.description}</p>
              </div>
            </div>
          </div>

          <div className="icon-settings-fields">
            {selectedGroup.fields.map((field) => (
              <div className="icon-settings-field" key={field.key}>
                <label htmlFor={`quick-${field.key}`}>{field.label}</label>

                {field.multiline ? (
                  <textarea
                    id={`quick-${field.key}`}
                    rows={4}
                    value={values[field.key] || ""}
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                    onChange={(event) => changeValue(field.key, event.target.value)}
                  />
                ) : (
                  <input
                    id={`quick-${field.key}`}
                    type={field.type || "text"}
                    value={values[field.key] || ""}
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}...`}
                    onChange={(event) => changeValue(field.key, event.target.value)}
                  />
                )}

                <small>{field.key}</small>
              </div>
            ))}
          </div>

          <div className="icon-settings-editor-actions">
            <button
              type="button"
              className="icon-settings-cancel"
              onClick={() => setActiveGroup(null)}
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              type="button"
              className="icon-settings-save"
              onClick={() => saveGroup(selectedGroup)}
              disabled={isPending}
            >
              {isPending && savingGroup === selectedGroup.title ? (
                <> <i className="bi bi-arrow-repeat" /> Saving...</>
              ) : (
                <> <i className="bi bi-check2-circle" /> Save Changes</>
              )}
            </button>
          </div>
        </div>
      )}

      <p className="quick-settings-note">
        <i className="bi bi-info-circle" />
        Changes saved here are recorded through the existing settings activity log.
      </p>
    </section>
  );
}
