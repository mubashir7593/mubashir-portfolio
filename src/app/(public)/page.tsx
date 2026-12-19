import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ProjectsFilter from "./projects/ProjectsFilter";
import ContactForm from "../ContactForm";

export const instant = false;

export default async function HomePage() {
  await connection();

  const supabase = await createClient();

  const [
    settingsResult,
    projectsResult,
    skillsResult,
    educationResult,
    experienceResult,
    testimonialsResult,
  ] = await Promise.all([
    supabase.from("site_settings").select("*"),
    supabase.from("projects").select("*").order("sort_order").order("created_at", { ascending: false }),
    supabase.from("skills").select("*").order("sort_order"),
    supabase.from("education").select("*").order("sort_order"),
    supabase.from("experience").select("*").order("sort_order"),
    supabase
      .from("testimonials")
      .select("*")
      .eq("visibility", "PUBLISHED")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
  ]);

  const settings = (settingsResult.data || []).reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  const name = settings.site_name || "Muhammad Mubashir Irshad";
  const heroTitle = settings.hero_title || `Hi, I'm ${name}.`;
  const heroDescription =
    settings.hero_description ||
    "I am a Computer Science student interested in exploring data, developing intelligent solutions and building useful web applications.";
  const heroSubtitle =
    settings.hero_subtitle || "COMPUTER SCIENCE STUDENT / WEB DEVELOPER";

  const projects = projectsResult.data || [];
  const skills = skillsResult.data || [];
  const education = educationResult.data || [];
  const experience = experienceResult.data || [];
  const testimonials = testimonialsResult.data || [];

  const skillGroups = skills.reduce<Record<string, typeof skills>>(
    (groups, skill) => {
      const category = skill.category || "Other";
      if (!groups[category]) groups[category] = [];
      groups[category].push(skill);
      return groups;
    },
    {},
  );

  return (
    <main>
      {/* HOME */}
      <section className="hero-modern" id="home">
        <div className="container hero-modern-grid">
          <div className="hero-modern-content">
            <div className="hero-availability">
              <span className="status-dot" />
              OPEN TO LEARNING & OPPORTUNITIES
            </div>

            <p className="hero-overline">{heroSubtitle}</p>
            <h1>{heroTitle}</h1>

            <p className="hero-modern-description">
              Hi, I'm <strong>{name}</strong>. {heroDescription}
            </p>

            <div className="hero-modern-buttons">
              <a href="#projects" className="hero-btn-primary">
                Explore my work
                <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </a>

              <a href="#contact" className="hero-btn-secondary">
                Let's connect
              </a>

              {settings.resume_url && (
                <a
                  href={settings.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-btn-secondary"
                >
                  Download Resume
                  <i className="bi bi-download" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="hero-modern-bottom">
              <span>BASED IN PAKISTAN</span>
              <span>INTERESTED IN AI Â· DATA Â· WEB</span>
            </div>
          </div>

          <div className="hero-modern-visual">
            <div className="hero-visual-glow" />

            <div className="hero-profile-card">
              <div className="hero-profile-top">
                <span>PERSONAL PROFILE</span>
                <span className="hero-profile-index">01 / 01</span>
              </div>

              <div className="hero-monogram">
                {settings.profile_image ? (
                  <img
                    src={settings.profile_image}
                    alt={`${name} profile`}
                    className="hero-profile-image"
                  />
                ) : (
                  <>
                    MI
                    <span className="monogram-dot">.</span>
                  </>
                )}
              </div>

              <div className="hero-profile-details">
                <h2>{name}</h2>
                <p>Computer Science Student</p>
              </div>

              <div className="hero-profile-divider" />

              <div className="hero-interest-list">
                <div><span>01</span><strong>Web Development</strong><span><i className="bi bi-arrow-up-right" aria-hidden="true" /></span></div>
                <div><span>02</span><strong>Artificial Intelligence</strong><span><i className="bi bi-arrow-up-right" aria-hidden="true" /></span></div>
                <div><span>03</span><strong>Data Science</strong><span><i className="bi bi-arrow-up-right" aria-hidden="true" /></span></div>
              </div>

              <div className="hero-profile-footer">
                <span>CURIOUS MIND. PRACTICAL BUILDER.</span>
                <span>2026</span>
              </div>
            </div>

            <div className="hero-floating-note">
              <span className="floating-note-icon">
                <i className="bi bi-stars" aria-hidden="true" />
              </span>
              <div>
                <strong>Always learning</strong>
                <span>Always building</span>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-scroll-indicator">
          <span />
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-modern section" id="about">
        <div className="container">
          <div className="about-modern-grid">
            <div className="about-modern-title">
              <p className="hero-overline">A LITTLE ABOUT ME</p>
              <h2>
                Curious by nature.
                <br />
                <span>Driven by ideas.</span>
              </h2>
              <div className="about-modern-mark">MI<span>.</span></div>
            </div>

            <div className="about-modern-content">
              <p className="about-modern-lead">
                I'm <strong>{name}</strong>, a Computer Science student
                passionate about technology and creating useful digital solutions.
              </p>

              <p>
                {settings.about_description ||
                  "I enjoy exploring Artificial Intelligence, Data Science, Machine Learning and Web Development while building practical projects and learning new technologies."}
              </p>

              <div className="about-modern-facts">
                <div>
                  <span>EDUCATION</span>
                  <strong>BS Computer Science</strong>
                </div>
                <div>
                  <span>FOCUS AREAS</span>
                  <strong>AI Â· Data Science Â· Web</strong>
                </div>
                <div>
                  <span>BASED IN</span>
                  <strong>Pakistan</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SKILLS */}
      <section className="skills-modern section" id="skills">
        <div className="container">
          <div className="skills-modern-heading">
            <div>
              <p className="hero-overline">WHAT I WORK WITH</p>
              <h2>Skills & <span className="text-blue">Technologies.</span></h2>
              <p>Tools, technologies and concepts I use while learning and building practical projects.</p>
            </div>
          </div>

          <div className="skills-modern-grid">
            {Object.entries(skillGroups).map(([category, items], index) => (
              <article className="skills-modern-card" key={category}>
                <div className="skills-card-top">
                  <span className="skills-card-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="skills-card-arrow">
                    <i className="bi bi-arrow-up-right" aria-hidden="true" />
                  </span>
                </div>
                <h3>{category}</h3>
                <p>Technologies and concepts I am learning and practicing.</p>
                <div className="skills-modern-tags">
                  {items.map((skill) => (
                    <span key={skill.id}>{skill.name}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {skills.length === 0 && (
            <p className="text-center text-secondary">Skills will appear here soon.</p>
          )}

          <div className="skills-modern-footer">
            <span>CONTINUOUSLY LEARNING</span>
            <span>BUILDING SKILLS THROUGH PRACTICE</span>
          </div>
        </div>
      </section>

      {/* EDUCATION AND EXPERIENCE */}
      <section className="journey-modern section" id="journey">
        <div className="container">
          <div className="journey-modern-heading">
            <div>
              <p className="hero-overline">MY BACKGROUND</p>
              <h2>The learning <span className="text-blue">journey.</span></h2>
              <p>My academic background and practical experiences that continue to shape my growth.</p>
            </div>
          </div>

          <div className="journey-columns">
            <div className="journey-column" id="education">
              <div className="journey-column-heading">
                <span className="journey-heading-icon">
                  <i className="bi bi-mortarboard" aria-hidden="true" />
                </span>
                <h3>Education</h3>
              </div>

              <div className="journey-timeline">
                {education.map((item, index) => (
                  <article className="journey-item" key={item.id}>
                    <span className="journey-timeline-dot" />
                    <span className="journey-item-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="journey-item-date">
                      {item.start_date || "Academic Journey"}
                      {item.start_date && item.end_date ? " â€” " : ""}
                      {item.current ? "Present" : item.end_date || ""}
                    </span>
                    <h4>{item.degree}</h4>
                    <p className="journey-institution">{item.institution}</p>
                    {item.location && <p className="journey-location">{item.location}</p>}
                    {item.description && <p className="journey-description">{item.description}</p>}
                  </article>
                ))}

                {education.length === 0 && (
                  <p className="text-secondary">Education details will appear here soon.</p>
                )}
              </div>
            </div>

            <div className="journey-column" id="experience">
              <div className="journey-column-heading">
                <span className="journey-heading-icon">
                  <i className="bi bi-briefcase" aria-hidden="true" />
                </span>
                <h3>Experience</h3>
              </div>

              <div className="journey-timeline">
                {experience.map((item, index) => (
                  <article className="journey-item" key={item.id}>
                    <span className="journey-timeline-dot" />
                    <span className="journey-item-number">{String(index + 1).padStart(2, "0")}</span>
                    <span className="journey-item-date">
                      {item.start_date || "Practical Journey"}
                      {item.start_date && item.end_date ? " â€” " : ""}
                      {item.current ? "Present" : item.end_date || ""}
                    </span>
                    <h4>{item.role}</h4>
                    <p className="journey-institution">{item.company}</p>
                    {item.location && <p className="journey-location">{item.location}</p>}
                    {item.description && <p className="journey-description">{item.description}</p>}
                  </article>
                ))}

                {experience.length === 0 && (
                  <p className="text-secondary">Experience details will appear here soon.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROJECTS */}
      <section className="projects-modern section" id="projects">
        <div className="container">
          <div className="projects-modern-heading">
            <div>
              <p className="hero-overline">SELECTED WORK</p>
              <h2>Things I've <span className="text-blue">built.</span></h2>
              <p>A selection of projects, experiments and practical solutions I have worked on.</p>
            </div>
            <span className="projects-index">PORTFOLIO / 01</span>
          </div>

          <ProjectsFilter projects={projects} />
        </div>
      </section>

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section className="testimonials-modern section" id="testimonials">
          <div className="container">
            <div className="testimonials-modern-heading">
              <div>
                <p className="hero-overline">CLIENT FEEDBACK</p>
                <h2>Words from <span className="text-blue">people.</span></h2>
                <p>Feedback and experiences shared by people I have worked with.</p>
              </div>
              <span className="projects-index">FEEDBACK / 01</span>
            </div>

            <div className="testimonials-modern-grid">
              {testimonials.map((item) => (
                <article className="testimonial-modern-card" key={item.id}>
                  <div className="testimonial-modern-top">
                    <span className="testimonial-modern-quote">“</span>
                    <span className="testimonial-modern-rating" aria-label={`${item.rating} out of 5 stars`}>
                      {"★".repeat(item.rating)}
                      <span>{"☆".repeat(5 - item.rating)}</span>
                    </span>
                  </div>

                  <p className="testimonial-modern-content">{item.content}</p>

                  <div className="testimonial-modern-person">
                    {item.avatar_url ? (
                      <img
                        src={item.avatar_url}
                        alt={item.client_name}
                        className="testimonial-modern-avatar"
                        loading="lazy"
                      />
                    ) : (
                      <span className="testimonial-modern-avatar testimonial-modern-initial">
                        {item.client_name.charAt(0).toUpperCase()}
                      </span>
                    )}

                    <div>
                      <h3>{item.client_name}</h3>
                      {(item.client_role || item.company) && (
                        <p>
                          {[item.client_role, item.company].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT */}
      <section className="contact-modern section" id="contact">
        <div className="container">
          <div className="projects-modern-heading">
            <div>
              <p className="hero-overline">GET IN TOUCH</p>
              <h2>Let's work <span className="text-blue">together.</span></h2>
              <p>Have a project, an idea or just want to say hello? Send me a message.</p>
              {settings.contact_email && (
                <p>
                  Email: <a href={`mailto:${settings.contact_email}`}>{settings.contact_email}</a>
                </p>
              )}
            </div>
            <span className="projects-index">CONTACT / 01</span>
          </div>

          <ContactForm />
        </div>
      </section>
    </main>
  );
}
