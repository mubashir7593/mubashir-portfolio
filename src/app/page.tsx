
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Contact form component import
import ContactForm from "./ContactForm";

// Default About description agar Supabase mein description available na ho
const defaultAbout =
  "I'm a Computer Science student interested in Data Science, Artificial Intelligence, Machine Learning and Web Development. I enjoy learning new technologies and building practical solutions.";

// =====================================================
// HOME CONTENT COMPONENT
// Is component mein homepage ka sara data fetch aur display hota hai
// =====================================================

async function HomeContent() {

  // Dynamic rendering ke liye connection ka wait
  await connection();

  // Supabase server client create karna
  const supabase = await createClient();

  // =====================================================
  // FETCH DATA FROM SUPABASE
  // Database se settings, skills, projects, education aur experience
  // ek saath fetch ho rahe hain
  // =====================================================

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

  // =====================================================
  // SKILL TYPE
  // Skills table ke data ka TypeScript structure
  // =====================================================

  type SkillRow = {
    id: string;
    name: string;
    category: string | null;
    level?: string | null;
    sort_order?: number | null;
  };

  // =====================================================
  // WEBSITE SETTINGS
  // Supabase settings ko key-value object mein convert karna
  // =====================================================

  const settings = (settingsResult.data || []).reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  // Database results ko variables mein store karna
  const skills = (skillsResult.data ?? []) as SkillRow[];
  const projects = projectsResult.data || [];
  const education = educationResult.data || [];
  const experience = experienceResult.data || [];

  // =====================================================
  // GROUP SKILLS BY CATEGORY
  // Example: Web Development, Data Science, AI etc.
  // =====================================================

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

  // =====================================================
  // WEBSITE CONTENT VARIABLES
  // Settings table se values lena, warna default values use karna
  // =====================================================

  const name = settings.site_name || "Muhammad Mubashir Irshad";

  const email = settings.contact_email || "";

  const heroTitle = settings.hero_title || `Hi, I'm ${name}.`;

  const heroDescription =
    settings.hero_description ||
    "I am a Computer Science student interested in exploring data, developing intelligent solutions and building useful web applications.";

  const aboutDescription =
    settings.about_description || defaultAbout;

  return (
    <main>

      {/* =================================================
          1. HEADER / NAVIGATION
          Website ka top menu aur different sections ke links
      ================================================= */}

      <header className="site-header">
        <nav className="navbar container">

          {/* Website Logo */}
          <a href="#home" className="logo">
            Mubashir<span>.</span>
          </a>

          {/* Navigation Links */}
          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#education">Education</a>

            {/* Contact section par le jane wala button */}
            <a href="#contact" className="nav-contact">
              Contact Me
            </a>
          </div>

        </nav>
      </header>

      {/* =================================================
          2. HERO SECTION
          Homepage ka first section jahan name aur introduction hai
      ================================================= */}

      <section className="hero section" id="home">
        <div className="container hero-grid">

          {/* Left Side: Introduction */}
          <div className="hero-content">

            <span className="eyebrow">
              BSCS STUDENT · TECH ENTHUSIAST
            </span>

            {/* Dynamic name aur hero title */}
            <h1>
              {heroTitle.split(name)[0]}
              <span className="text-blue">{name}</span>
              {heroTitle.split(name).slice(1).join(name)}
            </h1>

            {/* Professional interests */}
            <h2>
              Data Science Enthusiast
              <br />
              AI & Machine Learning Learner
              <br />
              <span className="web-title">Web Developer</span>
            </h2>

            {/* Description from Supabase */}
            <p className="hero-description">
              {heroDescription}
            </p>

            {/* Hero action buttons */}
            <div className="hero-buttons">
              <a href="#projects" className="button button-primary">
                Explore My Work
              </a>

              <a href="#contact" className="button button-outline">
                Contact Me
              </a>
            </div>

            {/* Learning status */}
            <div className="hero-note">
              <span className="status-dot"></span>
              Learning, building and improving every day.
            </div>

          </div>

          {/* Right Side: Profile Card */}
          <div className="hero-card">

            <div className="profile-initials">MI</div>

            <h3>{name}</h3>

            <p>Computer Science Student</p>

            <div className="card-divider"></div>

            {/* Main learning interests */}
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

            <div className="profile-label">
              MY LEARNING FOCUS
            </div>

          </div>
        </div>
      </section>

      {/* =================================================
          3. ABOUT SECTION
          Personal introduction aur background information
      ================================================= */}

      <section className="section about-section" id="about">
        <div className="container">

          {/* Section heading */}
          <div className="section-heading">
            <span className="eyebrow">GET TO KNOW ME</span>

            <h2>
              About <span className="text-blue">Me</span>
            </h2>

            <p>
              A little introduction about my background and interests.
            </p>
          </div>

          <div className="about-grid">

            {/* About description */}
            <div className="about-main">
              <h3>
                Interested in turning data into
                <span className="text-blue"> meaningful insights.</span>
              </h3>

              <p>{aboutDescription}</p>
            </div>

            {/* Personal details */}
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

      {/* =================================================
          4. SKILLS SECTION
          Supabase se skills fetch karke category wise display karna
      ================================================= */}

      <section className="section" id="skills">
        <div className="container">

          <div className="section-heading">
            <span className="eyebrow">WHAT I WORK WITH</span>

            <h2>
              My Technical <span className="text-blue">Skills</span>
            </h2>

            <p>
              Technologies and concepts I am learning and working with.
            </p>
          </div>

          {/* Skill category cards */}
          <div className="skills-grid">

            {Object.entries(skillGroups).map(([category, items]) => (
              <article className="skill-card" key={category}>

                {/* Category icon */}
                <div className="skill-icon">
                  {category === "Data Science"
                    ? "DS"
                    : category.toLowerCase().includes("web")
                      ? "WD"
                      : category.toLowerCase().includes("ai")
                        ? "AI"
                        : "SK"}
                </div>

                {/* Category name */}
                <h3>{category}</h3>

                <p>
                  Skills and technologies I am learning and practicing.
                </p>

                {/* Individual skills */}
                <div className="skill-tags">
                  {items.map((skill) => (
                    <span key={skill.id}>{skill.name}</span>
                  ))}
                </div>

              </article>
            ))}

          </div>

          {/* Message when no skills exist */}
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

      {/* =================================================
          5. PROJECTS SECTION
          Featured projects, images, technologies aur links
      ================================================= */}

      <section className="section projects-section" id="projects">
        <div className="container">

          <div className="section-heading">
            <span className="eyebrow">MY RECENT WORK</span>

            <h2>
              Featured <span className="text-blue">Projects</span>
            </h2>

            <p>
              Projects I am building and learning from.
            </p>
          </div>

          {/* Projects grid */}
          <div className="projects-grid">

            {/* Sirf featured projects show honge */}
            {projects.filter((project) => project.featured).length > 0 ? (

              projects
                .filter((project) => project.featured)
                .map((project) => (

                  <article className="project-card" key={project.id}>

                    {/* Project image from Supabase Storage */}
                    {project.image_url && (
                      <div className="project-image">
                        <img
                          src={project.image_url}
                          alt={project.title}
                          loading="lazy"
                        />
                      </div>
                    )}

                    {/* Project status */}
                    <div className="project-top">
                      <span className="project-number">
                        PROJECT
                      </span>

                      <span className="project-status">
                        {project.status || "In Progress"}
                      </span>
                    </div>

                    {/* Project category */}
                    <span className="project-category">
                      {project.category}
                    </span>

                    {/* Project title and description */}
                    <h3>{project.title}</h3>

                    <p>{project.description}</p>

                    {/* Technologies used in project */}
                    <div className="project-tags">
                      {(project.technologies || []).map(
                        (technology: string) => (
                          <span key={technology}>
                            {technology}
                          </span>
                        ),
                      )}
                    </div>

                    {/* GitHub and Live Demo links */}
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

              /* Message when no featured projects exist */
              <p className="text-secondary">
                Featured projects will appear here soon.
              </p>

            )}

          </div>
        </div>
      </section>

      {/* =================================================
          6. EDUCATION SECTION
          Supabase education table se academic records
      ================================================= */}

      <section className="section education-section" id="education">
        <div className="container">

          <div className="section-heading">
            <span className="eyebrow">MY BACKGROUND</span>

            <h2>
              Education & <span className="text-blue">Learning</span>
            </h2>

            <p>
              My academic journey and current learning direction.
            </p>
          </div>

          {/* Education records */}
          <div className="education-list">

            {education.map((item) => (
              <div className="education-card" key={item.id}>

                <div className="education-icon">ED</div>

                <div>
                  <span className="education-label">EDUCATION</span>

                  <h3>{item.degree}</h3>

                  <p>{item.institution}</p>

                  {item.location && <p>{item.location}</p>}

                  {/* Education duration */}
                  <span className="education-detail">
                    {item.start_date || ""}
                    {item.start_date && item.end_date ? " - " : ""}
                    {item.current ? "Present" : item.end_date || ""}
                  </span>

                  {/* Additional description */}
                  {item.description && <p>{item.description}</p>}
                </div>

              </div>
            ))}

            {/* Empty state */}
            {education.length === 0 && (
              <p className="text-secondary">
                Education details will appear here soon.
              </p>
            )}

          </div>
        </div>
      </section>

      {/* =================================================
          7. EXPERIENCE SECTION
          Work experience aur practical activities
      ================================================= */}

      <section className="section" id="experience">
        <div className="container">

          <div className="section-heading">
            <span className="eyebrow">MY JOURNEY</span>

            <h2>
              Experience & <span className="text-blue">Activities</span>
            </h2>

            <p>
              My practical and professional experience.
            </p>
          </div>

          {/* Experience records */}
          <div className="education-list">

            {experience.map((item) => (
              <div className="education-card" key={item.id}>

                <div className="education-icon">EX</div>

                <div>
                  <span className="education-label">EXPERIENCE</span>

                  <h3>{item.role}</h3>

                  <p>{item.company}</p>

                  {item.location && <p>{item.location}</p>}

                  {/* Experience duration */}
                  <span className="education-detail">
                    {item.start_date || ""}
                    {item.start_date && item.end_date ? " - " : ""}
                    {item.current ? "Present" : item.end_date || ""}
                  </span>

                  {/* Experience description */}
                  {item.description && <p>{item.description}</p>}
                </div>

              </div>
            ))}

            {/* Empty state */}
            {experience.length === 0 && (
              <p className="text-secondary">
                Experience details will appear here soon.
              </p>
            )}

          </div>
        </div>
      </section>

      {/* =================================================
          8. CONTACT SECTION
          ContactForm component visitor ka message submit karega
          Server action message Supabase mein save karega
      ================================================= */}

      <section className="section contact-section" id="contact">
        <div className="container">

          {/* Contact section layout */}
          <div className="contact-grid">

            {/* Left side: Contact introduction */}
            <div className="contact-info">

              <span className="eyebrow">
                LET'S CONNECT
              </span>

              <h2>
                Let's build something
                <span className="text-blue"> amazing.</span>
              </h2>

              <p>
                Have a project, question or collaboration idea?
                Send me a message. I would love to hear from you.
              </p>

              {/* Email address from Supabase settings */}
              {email && (
                <div className="contact-email">
                  <i className="bi bi-envelope"></i>

                  <a href={`mailto:${email}`}>
                    {email}
                  </a>
                </div>
              )}

            </div>

            {/* Right side: Functional contact form */}
            {/* ContactForm component handles form submission and feedback */}
            <ContactForm />

          </div>
        </div>
      </section>

      {/* =================================================
          9. FOOTER SECTION
          Website ka bottom area, copyright aur back-to-top link
      ================================================= */}

      <footer className="site-footer">
        <div className="container footer-content">

          {/* Footer logo */}
          <a href="#home" className="logo">
            Mubashir<span>.</span>
          </a>

          {/* Dynamic copyright name */}
          <p>
            © 2026 {name}. All rights reserved.
          </p>

          {/* Back to top navigation */}
          <a href="#home" className="back-top">
            Back to top ↑
          </a>

        </div>
      </footer>

    </main>
  );
}

// =====================================================
// MAIN HOME COMPONENT
// Suspense loading state ke saath homepage render karta hai
// =====================================================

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
