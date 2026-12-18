import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProjectsFilter from "./ProjectsFilter";

export const instant = false;

export default async function ProjectsPage() {
  await connection();

  const supabase = await createClient();

  const { data: projects, error } = await supabase
    .from("projects")
    .select("*")
    .eq("visibility", "PUBLISHED")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <main>
      <section className="projects-modern section" id="projects">
        <div className="container">
          <div className="projects-modern-heading">
            <div>
              <p className="hero-overline">MY WORK</p>
              <h2>
                Things I've <span className="text-blue">built.</span>
              </h2>
              <p>
                Explore my projects, technologies, practical solutions
                and the work behind every idea.
              </p>
            </div>
            <span className="projects-index">PORTFOLIO / PROJECTS</span>
          </div>

          {error ? (
            <p className="alert alert-warning">
              Projects could not be loaded right now.
            </p>
          ) : (
            <ProjectsFilter projects={projects || []} />
          )}
        </div>
      </section>
    </main>
  );
}
