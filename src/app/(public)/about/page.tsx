import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function AboutPage() {
  await connection();

  const supabase = await createClient();

  const [settingsResult, skillsResult, educationResult, experienceResult] =
    await Promise.all([
      supabase.from("site_settings").select("*"),
      supabase.from("skills").select("*").order("sort_order"),
      supabase.from("education").select("*").order("sort_order"),
      supabase.from("experience").select("*").order("sort_order"),
    ]);

  const settings = (settingsResult.data || []).reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  const name = settings.site_name || "Muhammad Mubashir Irshad";
  const aboutDescription =
    settings.about_description ||
    "I'm a Computer Science student interested in Artificial Intelligence, Data Science, Machine Learning and Web Development. I enjoy learning new technologies and building practical solutions.";

  const skills = skillsResult.data || [];
  const education = educationResult.data || [];
  const experience = experienceResult.data || [];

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
      <section className="about-modern section" id="about">
        <div className="container">
          <div className="about-modern-grid">
            <div className="about-modern-title">
              <p className="hero-overline">GET TO KNOW ME</p>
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
                passionate about technology and creating useful digital
                solutions.
              </p>
              <p>{aboutDescription}</p>

              <div className="about-modern-facts">
                <div>
                  <span>EDUCATION</span>
                  <strong>BS Computer Science</strong>
                </div>
                <div>
                  <span>FOCUS AREAS</span>
                  <strong>AI · Data Science · Web</strong>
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

      <section className="skills-modern section" id="skills">
        <div className="container">
          <div className="skills-modern-heading">
            <div>
              <p className="hero-overline">WHAT I WORK WITH</p>
              <h2>Skills & <span className="text-blue">Technologies.</span></h2>
              <p>
                Tools, technologies and concepts I use while learning
                and building practical projects.
              </p>
            </div>
          </div>

          <div className="skills-modern-grid">
            {Object.entries(skillGroups).map(([category, items], index) => (
              <article className="skills-modern-card" key={category}>
                <div className="skills-card-top">
                  <span className="skills-card-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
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
            <p className="text-center text-secondary">
              Skills will appear here soon.
            </p>
          )}

          <div className="skills-modern-footer">
            <span>CONTINUOUSLY LEARNING</span>
            <span>BUILDING SKILLS THROUGH PRACTICE</span>
          </div>
        </div>
      </section>

      <section className="journey-modern section" id="education">
        <div className="container">
          <div className="journey-modern-heading">
            <div>
              <p className="hero-overline">MY BACKGROUND</p>
              <h2>The learning <span className="text-blue">journey.</span></h2>
              <p>
                My academic background and practical experiences
                that continue to shape my growth.
              </p>
            </div>
          </div>

          <div className="journey-columns">
            <div className="journey-column">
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
                    <span className="journey-item-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="journey-item-date">
                      {item.start_date || "Academic Journey"}
                      {item.start_date && item.end_date ? " — " : ""}
                      {item.current ? "Present" : item.end_date || ""}
                    </span>
                    <h4>{item.degree}</h4>
                    <p className="journey-institution">{item.institution}</p>
                    {item.location && (
                      <p className="journey-location">{item.location}</p>
                    )}
                    {item.description && (
                      <p className="journey-description">{item.description}</p>
                    )}
                  </article>
                ))}

                {education.length === 0 && (
                  <p className="text-secondary">
                    Education details will appear here soon.
                  </p>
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
                    <span className="journey-item-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="journey-item-date">
                      {item.start_date || "Practical Journey"}
                      {item.start_date && item.end_date ? " — " : ""}
                      {item.current ? "Present" : item.end_date || ""}
                    </span>
                    <h4>{item.role}</h4>
                    <p className="journey-institution">{item.company}</p>
                    {item.location && (
                      <p className="journey-location">{item.location}</p>
                    )}
                    {item.description && (
                      <p className="journey-description">{item.description}</p>
                    )}
                  </article>
                ))}

                {experience.length === 0 && (
                  <p className="text-secondary">
                    Experience details will appear here soon.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
