import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

const defaultAbout =
  "I'm a Computer Science student interested in Data Science, Artificial Intelligence, Machine Learning and Web Development. I enjoy learning new technologies and building practical solutions.";

async function HomeContent() {
  await connection();

  const supabase = await createClient();

  const [
    settingsResult,
    skillsResult,
    projectsResult,
    educationResult,
    experienceResult,
  ] = await Promise.all([
    supabase.from("site_settings").select("*"),
    supabase.from("skills").select("*").order("sort_order"),
    supabase
      .from("projects")
      .select("*")
      .order("sort_order")
      .order("created_at", { ascending: false }),
    supabase.from("education").select("*").order("sort_order"),
    supabase.from("experience").select("*").order("sort_order"),
  ]);
  type SkillRow = {
    id: string;
    name: string;
    category: string | null;
    level?: string | null;
    sort_order?: number | null;
  };

  const settings = (settingsResult.data || []).reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  const skills = (skillsResult.data ?? []) as SkillRow[];
  const projects = projectsResult.data || [];
  const education = educationResult.data || [];
  const experience = experienceResult.data || [];

  const skillGroups = skills.reduce<Record<string, SkillRow[]>>(
    (groups, skill) => {
      const category = skill.category || "Other";

      if (!groups[category]) {
        groups[category] = [];
      }

      groups[category].push(skill);
      return groups;
    },
    {},
  );

  const name = settings.site_name || "Muhammad Mubashir Irshad";
  const email = settings.contact_email || "";
  const heroTitle = settings.hero_title || `Hi, I'm ${name}.`;
  const heroDescription =
    settings.hero_description ||
    "I am a Computer Science student interested in exploring data, developing intelligent solutions and building useful web applications.";
  const aboutDescription = settings.about_description || defaultAbout;

  return (
    <main>
      <header className="site-header">
        <nav className="navbar container">
          <a href="#home" className="logo">
            Mubashir<span>.</span>
          </a>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#education">Education</a>
            <a href="#contact" className="nav-contact">
              Contact Me
            </a>
          </div>
        </nav>
      </header>

      <section className="hero section" id="home">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow">BSCS STUDENT · TECH ENTHUSIAST</span>

            <h1>
              {heroTitle.split(name)[0]}
              <span className="text-blue">{name}</span>
              {heroTitle.split(name).slice(1).join(name)}
            </h1>

            <h2>
              Data Science Enthusiast
              <br />
              AI & Machine Learning Learner
              <br />
              <span className="web-title">Web Developer</span>
            </h2>

            <p className="hero-description">{heroDescription}</p>

            <div className="hero-buttons">
              <a href="#projects" className="button button-primary">
                Explore My Work
              </a>
              <a href="#contact" className="button button-outline">
                Contact Me
              </a>
            </div>

            <div className="hero-note">
              <span className="status-dot"></span>
              Learning, building and improving every day.
            </div>
          </div>

          <div className="hero-card">
            <div className="profile-initials">MI</div>
            <h3>{name}</h3>
            <p>Computer Science Student</p>

            <div className="card-divider"></div>

            <div className="focus-list">
              <div>
                <span>01</span> Data Science
              </div>
              <div>
                <span>02</span> Artificial Intelligence
              </div>
              <div>
                <span>03</span> Machine Learning
              </div>
              <div>
                <span>04</span> Web Development
              </div>
            </div>

            <div className="profile-label">MY LEARNING FOCUS</div>
          </div>
        </div>
      </section>

      <section className="section about-section" id="about">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">GET TO KNOW ME</span>
            <h2>
              About <span className="text-blue">Me</span>
            </h2>
            <p>A little introduction about my background and interests.</p>
          </div>

          <div className="about-grid">
            <div className="about-main">
              <h3>
                Interested in turning data into
                <span className="text-blue"> meaningful insights.</span>
              </h3>

              <p>{aboutDescription}</p>
            </div>

            <div className="about-details">
              <div className="detail-item">
                <span className="detail-label">Name</span>
                <strong>{name}</strong>
              </div>

              <div className="detail-item">
                <span className="detail-label">Education</span>
                <strong>BS Computer Science</strong>
              </div>

              <div className="detail-item">
                <span className="detail-label">Primary Interests</span>
                <strong>Data Science, AI & ML</strong>
              </div>

              <div className="detail-item">
                <span className="detail-label">Additional Interest</span>
                <strong>Web Development</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="skills">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">WHAT I WORK WITH</span>
            <h2>
              My Technical <span className="text-blue">Skills</span>
            </h2>
            <p>Technologies and concepts I am learning and working with.</p>
          </div>

          <div className="skills-grid">
            {Object.entries(skillGroups).map(([category, items]) => (
              <article className="skill-card" key={category}>
                <div className="skill-icon">
                  {category === "Data Science"
                    ? "DS"
                    : category.toLowerCase().includes("web")
                      ? "WD"
                      : category.toLowerCase().includes("ai")
                        ? "AI"
                        : "SK"}
                </div>

                <h3>{category}</h3>
                <p>Skills and technologies I am learning and practicing.</p>

                <div className="skill-tags">
                  {items.map((skill) => (
                    <span key={skill.id}>{skill.name}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {skills.length === 0 && (
            <p className="text-center text-secondary">
              Skills will appear here soon.
            </p>
          )}

          <p className="skills-note">
            Skills represent my current learning and practical experience.
          </p>
        </div>
      </section>

      <section className="section projects-section" id="projects">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">MY RECENT WORK</span>
            <h2>
              Featured <span className="text-blue">Projects</span>
            </h2>
            <p>Projects I am building and learning from.</p>
          </div>

          <div className="projects-grid">
            {projects.filter((project) => project.featured).length > 0 ? (
              projects
                .filter((project) => project.featured)
                .map((project) => (
                  <article className="project-card" key={project.id}>
                    {project.image_url && (
                      <div className="project-image">
                        <img
                          src={project.image_url}
                          alt={project.title}
                          loading="lazy"
                        />
                      </div>
                    )}

                    <div className="project-top">
                      <span className="project-number">PROJECT</span>
                      <span className="project-status">
                        {project.status || "In Progress"}
                      </span>
                    </div>

                    <span className="project-category">{project.category}</span>

                    <h3>{project.title}</h3>
                    <p>{project.description}</p>

                    <div className="project-tags">
                      {(project.technologies || []).map(
                        (technology: string) => (
                          <span key={technology}>{technology}</span>
                        ),
                      )}
                    </div>

                    <div className="d-flex gap-3 mt-3">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          GitHub <i className="bi bi-arrow-up-right" />
                        </a>
                      )}

                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Live Demo <i className="bi bi-arrow-up-right" />
                        </a>
                      )}
                    </div>
                  </article>
                ))
            ) : (
              <p className="text-secondary">
                Featured projects will appear here soon.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="section education-section" id="education">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">MY BACKGROUND</span>
            <h2>
              Education & <span className="text-blue">Learning</span>
            </h2>
            <p>My academic journey and current learning direction.</p>
          </div>

          <div className="education-list">
            {education.map((item) => (
              <div className="education-card" key={item.id}>
                <div className="education-icon">ED</div>
                <div>
                  <span className="education-label">EDUCATION</span>
                  <h3>{item.degree}</h3>
                  <p>{item.institution}</p>
                  {item.location && <p>{item.location}</p>}
                  <span className="education-detail">
                    {item.start_date || ""}
                    {item.start_date && item.end_date ? " - " : ""}
                    {item.current ? "Present" : item.end_date || ""}
                  </span>
                  {item.description && <p>{item.description}</p>}
                </div>
              </div>
            ))}

            {education.length === 0 && (
              <p className="text-secondary">
                Education details will appear here soon.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="section" id="experience">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">MY JOURNEY</span>
            <h2>
              Experience & <span className="text-blue">Activities</span>
            </h2>
            <p>My practical and professional experience.</p>
          </div>

          <div className="education-list">
            {experience.map((item) => (
              <div className="education-card" key={item.id}>
                <div className="education-icon">EX</div>
                <div>
                  <span className="education-label">EXPERIENCE</span>
                  <h3>{item.role}</h3>
                  <p>{item.company}</p>
                  {item.location && <p>{item.location}</p>}
                  <span className="education-detail">
                    {item.start_date || ""}
                    {item.start_date && item.end_date ? " - " : ""}
                    {item.current ? "Present" : item.end_date || ""}
                  </span>
                  {item.description && <p>{item.description}</p>}
                </div>
              </div>
            ))}

            {experience.length === 0 && (
              <p className="text-secondary">
                Experience details will appear here soon.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="section contact-section" id="contact">
        <div className="container contact-box">
          <span className="eyebrow">LET'S CONNECT</span>
          <h2>Have a project or an idea?</h2>
          <p>
            I am interested in learning, collaborating and discussing ideas
            related to Data Science, AI, Machine Learning and Web Development.
          </p>

          <a
            href={email ? `mailto:${email}` : "#"}
            className="button button-primary"
          >
            Get In Touch
          </a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-content">
          <a href="#home" className="logo">
            Mubashir<span>.</span>
          </a>
          <p>© 2026 {name}. All rights reserved.</p>
          <a href="#home" className="back-top">
            Back to top ↑
          </a>
        </div>
      </footer>
    </main>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-vh-100 d-flex justify-content-center align-items-center">
          Loading portfolio...
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
