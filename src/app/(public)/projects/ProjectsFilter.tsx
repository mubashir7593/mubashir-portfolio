"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Project = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  description: string;
  technologies: string[] | null;
  image_url: string | null;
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
        new Set(projects.map((project) => project.category || "Other"))
      ),
    ],
    [projects]
  );

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter(
          (project) => (project.category || "Other") === activeCategory
        );

  return (
    <>
      <div className="projects-showcase-toolbar">
        <div className="projects-filter" aria-label="Filter projects by category">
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

        <span className="projects-results-count">
          {filteredProjects.length}{" "}
          {filteredProjects.length === 1 ? "PROJECT" : "PROJECTS"}
        </span>
      </div>

      {filteredProjects.length > 0 ? (
        <div className="projects-modern-grid">
          {filteredProjects.map((project, index) => (
            <Link
              href={`/projects/${project.slug}`}
              key={project.id}
              className="projects-card-link"
              aria-label={`View details for ${project.title}`}
            >
              <article className="projects-modern-card">
                <div className="projects-modern-image">
                  {project.image_url ? (
                    <img
                      src={project.image_url}
                      alt={`${project.title} project preview`}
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

                  {project.featured && (
                    <span className="project-featured-label">
                      <i className="bi bi-star-fill" aria-hidden="true" />
                      Featured
                    </span>
                  )}

                  <span className="project-image-overlay">
                    View Project <i className="bi bi-arrow-up-right" />
                  </span>
                </div>

                <div className="projects-modern-info">
                  <div className="projects-modern-meta">
                    <span>{project.category || "Development"}</span>
                    <span>
                      {(project.status || "IN_PROGRESS").replace(/_/g, " ")}
                    </span>
                  </div>

                  <h3>{project.title}</h3>
                  <p>{project.description}</p>

                  <div className="projects-modern-tags">
                    {(project.technologies || [])
                      .slice(0, 5)
                      .map((technology) => (
                        <span key={technology}>{technology}</span>
                      ))}
                    {(project.technologies || []).length > 5 && (
                      <span>
                        +{project.technologies!.length - 5} more
                      </span>
                    )}
                  </div>

                  <div className="projects-card-footer">
                    <strong>Explore Project</strong>
                    <span aria-hidden="true">
                      <i className="bi bi-arrow-up-right" />
                    </span>
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      ) : (
        <div className="projects-empty-state">
          <i className="bi bi-folder2-open" aria-hidden="true" />
          <h3>No projects found</h3>
          <p>No published projects are available in this category.</p>
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className="projects-filter-button active"
          >
            View all projects
          </button>
        </div>
      )}
    </>
  );
}