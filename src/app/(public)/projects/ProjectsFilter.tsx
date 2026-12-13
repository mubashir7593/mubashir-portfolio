"use client";

import { useMemo, useState } from "react";

type Project = {
  id: string;
  title: string;
  category: string | null;
  description: string;
  technologies: string[] | null;
  image_url: string | null;
  github_url: string | null;
  live_url: string | null;
  status: string | null;
  featured: boolean | null;
};

export default function ProjectsFilter({
  projects,
}: {
  projects: Project[];
}) {
  const [activeCategory, setActiveCategory] = useState("All");

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(projects.map((project) => project.category || "Other")),
      ),
    ],
    [projects],
  );

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter(
          (project) => (project.category || "Other") === activeCategory,
        );

  return (
    <>
      <div className="projects-filter">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={`projects-filter-button ${
              activeCategory === category ? "active" : ""
            }`}
            onClick={() => setActiveCategory(category)}
            aria-pressed={activeCategory === category}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="projects-modern-grid">
        {filteredProjects.map((project, index) => (
          <article className="projects-modern-card" key={project.id}>
            <div className="projects-modern-image">
              {project.image_url ? (
                <img
                  src={project.image_url}
                  alt={project.title}
                  loading="lazy"
                />
              ) : (
                <div className="project-placeholder">
                  <span>PROJECT</span>
                  <strong>{String(index + 1).padStart(2, "0")}</strong>
                </div>
              )}

              <span className="project-image-number">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <div className="projects-modern-info">
              <div className="projects-modern-meta">
                <span>{project.category || "DEVELOPMENT"}</span>
                <span>{project.status || "In Progress"}</span>
              </div>

              <h3>{project.title}</h3>
              <p>{project.description}</p>

              <div className="projects-modern-tags">
                {(project.technologies || []).map((technology) => (
                  <span key={technology}>{technology}</span>
                ))}
              </div>

              <div className="projects-modern-links">
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <i className="bi bi-github" aria-hidden="true" />
                    GitHub
                    <span>
                      <i className="bi bi-arrow-up-right" aria-hidden="true" />
                    </span>
                  </a>
                )}

                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live Preview
                    <span>
                      <i className="bi bi-arrow-up-right" aria-hidden="true" />
                    </span>
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <p className="text-center text-secondary">
          No projects found in this category.
        </p>
      )}
    </>
  );
}
