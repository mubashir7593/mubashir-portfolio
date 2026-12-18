import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

type ProjectDetails = {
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
  overview: string | null;
  problem_statement: string | null;
  solution: string | null;
  key_features: string[] | null;
  how_it_works: string | null;
  how_to_use: string | null;
  installation_guide: string | null;
  future_improvements: string | null;
  screenshots: string[] | null;
};

function DetailSection({
  number,
  title,
  content,
}: {
  number: string;
  title: string;
  content: string | null;
}) {
  if (!content?.trim()) return null;

  return (
    <section className="project-detail-section">
      <div className="project-detail-section-heading">
        <span>{number}</span>
        <h2>{title}</h2>
      </div>
      <div className="project-detail-copy">{content}</div>
    </section>
  );
}

export default async function ProjectDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .eq("visibility", "PUBLISHED")
    .maybeSingle();

  if (error || !data) notFound();

  const project = data as ProjectDetails;
  const status = (project.status || "IN_PROGRESS").replace(/_/g, " ");

  return (
    <main className="project-detail-page">
      <div className="container project-detail-container">
        <nav className="project-detail-breadcrumb" aria-label="Breadcrumb">
          <Link href="/projects">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            All Projects
          </Link>
          <span>/</span>
          <span>{project.title}</span>
        </nav>

        <header className="project-detail-hero">
          <div className="project-detail-kicker">
            <span>{project.category || "Development"}</span>
            {project.featured && (
              <span className="project-detail-featured">
                <i className="bi bi-star-fill" /> Featured Project
              </span>
            )}
          </div>

          <h1>{project.title}</h1>
          <p className="project-detail-description">{project.description}</p>

          <div className="project-detail-actions">
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail-primary-button"
              >
                <i className="bi bi-github" />
                GitHub Repository
                <i className="bi bi-arrow-up-right" />
              </a>
            )}

            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="project-detail-secondary-button"
              >
                <i className="bi bi-box-arrow-up-right" />
                Live Demo
              </a>
            )}
          </div>
        </header>

        {project.image_url && (
          <div className="project-detail-cover">
            <img src={project.image_url} alt={`${project.title} preview`} />
          </div>
        )}

        <div className="project-detail-layout">
          <div className="project-detail-content">
            <DetailSection
              number="01"
              title="Project Overview"
              content={project.overview || project.description}
            />

            <DetailSection
              number="02"
              title="Problem Statement"
              content={project.problem_statement}
            />

            <DetailSection
              number="03"
              title="Solution"
              content={project.solution}
            />

            {project.key_features?.length ? (
              <section className="project-detail-section">
                <div className="project-detail-section-heading">
                  <span>04</span>
                  <h2>Key Features</h2>
                </div>

                <div className="project-feature-list">
                  {project.key_features.map((feature, index) => (
                    <div className="project-feature-item" key={`${index}-${feature}`}>
                      <i className="bi bi-check-circle-fill" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <DetailSection
              number="05"
              title="How It Works"
              content={project.how_it_works}
            />

            <DetailSection
              number="06"
              title="How to Use"
              content={project.how_to_use}
            />

            <DetailSection
              number="07"
              title="Installation Guide"
              content={project.installation_guide}
            />

            {project.screenshots?.length ? (
              <section className="project-detail-section">
                <div className="project-detail-section-heading">
                  <span>08</span>
                  <h2>Screenshots Gallery</h2>
                </div>

                <div className="project-detail-gallery">
                  {project.screenshots.map((url, index) => (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      key={`${index}-${url}`}
                      aria-label={`Open screenshot ${index + 1}`}
                    >
                      <img
                        src={url}
                        alt={`${project.title} screenshot ${index + 1}`}
                        loading="lazy"
                      />
                      <span>
                        Screenshot {String(index + 1).padStart(2, "0")}
                        <i className="bi bi-arrow-up-right" />
                      </span>
                    </a>
                  ))}
                </div>
              </section>
            ) : null}

            <DetailSection
              number="09"
              title="Future Improvements"
              content={project.future_improvements}
            />
          </div>

          <aside className="project-detail-sidebar">
            <div className="project-info-card">
              <span className="project-info-eyebrow">PROJECT DETAILS</span>
              <h2>At a glance</h2>

              <div className="project-info-row">
                <span>Category</span>
                <strong>{project.category || "Development"}</strong>
              </div>

              <div className="project-info-row">
                <span>Status</span>
                <strong>{status}</strong>
              </div>

              <div className="project-info-technologies">
                <span>TECHNOLOGIES USED</span>
                <div>
                  {(project.technologies || []).length ? (
                    project.technologies!.map((technology) => (
                      <span key={technology}>{technology}</span>
                    ))
                  ) : (
                    <p>No technologies listed.</p>
                  )}
                </div>
              </div>

              {project.github_url && (
                <a
                  className="project-info-link"
                  href={project.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <i className="bi bi-github" /> View source code
                  <i className="bi bi-arrow-up-right" />
                </a>
              )}
            </div>
          </aside>
        </div>

        <footer className="project-detail-bottom">
          <div>
            <span>MORE TO EXPLORE</span>
            <h2>Discover more projects.</h2>
          </div>
          <Link href="/projects">
            Browse All Projects
            <i className="bi bi-arrow-right" />
          </Link>
        </footer>
      </div>
    </main>
  );
}