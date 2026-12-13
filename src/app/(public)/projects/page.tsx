import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProjectsFilter from "./ProjectsFilter";

export const instant = false;

export default async function ProjectsPage() {
  await connection();

  const supabase = await createClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order")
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
                A collection of projects, experiments and practical
                solutions I have worked on.
              </p>
            </div>

            <span className="projects-index">PORTFOLIO / PROJECTS</span>
          </div>

          <ProjectsFilter projects={projects || []} />
        </div>
      </section>
    </main>
  );
}
