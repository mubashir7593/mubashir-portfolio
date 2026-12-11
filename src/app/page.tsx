
/*
=========================================================
  PERSONAL PORTFOLIO WEBSITE
  Main Homepage File: page.tsx

  TECHNOLOGIES:
  - Next.js App Router
  - TypeScript
  - Supabase Database
  - Supabase Authentication
  - Bootstrap / Custom CSS

  MAIN FEATURES:
  1. Dynamic Navbar
  2. Hero Section
  3. About Section
  4. Skills Section
  5. Projects Section
  6. Education Section
  7. Experience Section
  8. Contact Form
  9. Dynamic Footer

  IMPORTANT:
  Website content is managed through Supabase Admin Panel.
  Avoid removing database queries and existing components.
=========================================================
*/

// =======================================================
// 1. IMPORTS
// Required components and Supabase utilities
// =======================================================

import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

import ContactForm from "./ContactForm";
import Navbar from "./Navbar";

// =======================================================
// 2. DEFAULT CONTENT
// Fallback About description when Supabase has no value
// =======================================================

const defaultAbout =
  "I'm a Computer Science student interested in Data Science, Artificial Intelligence, Machine Learning and Web Development. I enjoy learning new technologies and building practical solutions.";

// =======================================================
// 3. HOME CONTENT COMPONENT
// This component fetches data and renders all homepage sections
// =======================================================

async function HomeContent() {

  // Enable dynamic rendering for database content
  await connection();

  // Initialize Supabase server client
  const supabase = await createClient();

  // =====================================================
  // 4. FETCH DATA FROM SUPABASE
  // All website content is retrieved from database tables
  //
  // site_settings : Website text, SEO, social links, images
  // skills        : Skills and technologies
  // projects      : Portfolio projects
  // education     : Academic history
  // experience    : Work experience
  //
  // IMPORTANT:
  // Keep these queries when updating the homepage.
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
  // 5. SKILL DATA TYPE
  // Defines the structure of each skill record
  // =====================================================

  type SkillRow = {
    id: string;
    name: string;
    category: string | null;
    level?: string | null;
    sort_order?: number | null;
  };

  // =====================================================
  // 6. CONVERT SETTINGS INTO KEY-VALUE OBJECT
  //
  // Example:
  // settings.site_name
  // settings.hero_title
  // settings.contact_email
  //
  // This allows easy access to Admin Panel settings.
  // =====================================================

  const settings = (settingsResult.data || []).reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  // Store database records in variables
  const skills = (skillsResult.data ?? []) as SkillRow[];
  const projects = projectsResult.data || [];
  const education = educationResult.data || [];
  const experience = experienceResult.data || [];

  // =====================================================
  // 7. GROUP SKILLS BY CATEGORY
  //
  // Example:
  // Web Development
  // Artificial Intelligence
  // Data Science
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
  // 8. DYNAMIC WEBSITE SETTINGS
  // These values are controlled through Admin Panel.
  //
  // site_name       : Website owner's name
  // contact_email   : Contact email
  // hero_title      : Main homepage heading
  // hero_description: Hero introduction
  // hero_subtitle   : Small heading above hero title
  // about_description: About section content
  //
  // Fallback values are used when settings are empty.
  // =====================================================

  const name = settings.site_name || "Muhammad Mubashir Irshad";

  const email = settings.contact_email || "";

  const heroTitle =
    settings.hero_title || `Hi, I'm ${name}.`;

  const heroDescription =
    settings.hero_description ||
    "I am a Computer Science student interested in exploring data, developing intelligent solutions and building useful web applications.";

  const heroSubtitle =
    settings.hero_subtitle ||
    "COMPUTER SCIENCE STUDENT / WEB DEVELOPER";

  const aboutDescription =
    settings.about_description || defaultAbout;

  return (
    <main>

      {/* =================================================
          9. NAVBAR / HEADER
          File: Navbar.tsx

          Features:
          - Responsive navigation
          - Mobile menu
          - Dynamic website name
          - Dynamic navigation labels

          Admin Settings keys:
          nav_home_label
          nav_about_label
          nav_skills_label
          nav_projects_label
          nav_education_label
          nav_experience_label
          nav_contact_label
      ================================================= */}

      <Navbar
        siteName={name}
        navLabels={{
          home: settings.nav_home_label,
          about: settings.nav_about_label,
          skills: settings.nav_skills_label,
          projects: settings.nav_projects_label,
          education: settings.nav_education_label,
          experience: settings.nav_experience_label,
          contact: settings.nav_contact_label,
        }}
      />

      {/* =================================================
          10. HERO SECTION
          First section visitors see on homepage.

          Dynamic settings:
          hero_title
          hero_subtitle
          hero_description
          profile_image
          resume_url

          Features:
          - Main introduction
          - Profile image
          - Resume link
          - Projects and contact buttons

          To change hero text, use Admin Panel Settings.
      ================================================= */}

      <section className="hero-modern" id="home">
        <div className="container hero-modern-grid">

          {/* Hero left column: Introduction */}
          <div className="hero-modern-content">

            <div className="hero-availability">
              <span className="status-dot" />
              OPEN TO LEARNING & OPPORTUNITIES
            </div>

            {/* Dynamic small heading */}
            <p className="hero-overline">
              {heroSubtitle}
            </p>

            {/* Dynamic main heading */}
            <h1>{heroTitle}</h1>

            {/* Dynamic introduction */}
            <p className="hero-modern-description">
              Hi, I'm <strong>{name}</strong>. {heroDescription}
            </p>

            {/* Hero action buttons */}
            <div className="hero-modern-buttons">

              <a href="#projects" className="hero-btn-primary">
                Explore my work <span>↗</span>
              </a>

              <a href="#contact" className="hero-btn-secondary">
                Let's connect
              </a>

              {/* Resume appears only when a PDF URL exists */}
              {settings.resume_url && (
                <a
                  href={settings.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-btn-secondary"
                >
                  Download Resume ↓
                </a>
              )}

            </div>

            {/* Hero bottom information */}
            <div className="hero-modern-bottom">
              <span>BASED IN PAKISTAN</span>
              <span>INTERESTED IN AI · DATA · WEB</span>
            </div>

          </div>

          {/* Hero right column: Profile card */}
          <div className="hero-modern-visual">

            <div className="hero-visual-glow" />

            <div className="hero-profile-card">

              <div className="hero-profile-top">
                <span>PERSONAL PROFILE</span>
                <span className="hero-profile-index">01 / 01</span>
              </div>

              {/* Profile image from Supabase Storage */}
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

              {/* Profile name and designation */}
              <div className="hero-profile-details">
                <h2>{name}</h2>
                <p>Computer Science Student</p>
              </div>

              <div className="hero-profile-divider" />

              {/* Main areas of interest */}
              <div className="hero-interest-list">

                <div>
                  <span>01</span>
                  <strong>Web Development</strong>
                  <span>↗</span>
                </div>

                <div>
                  <span>02</span>
                  <strong>Artificial Intelligence</strong>
                  <span>↗</span>
                </div>

                <div>
                  <span>03</span>
                  <strong>Data Science</strong>
                  <span>↗</span>
                </div>

              </div>

              <div className="hero-profile-footer">
                <span>CURIOUS MIND. PRACTICAL BUILDER.</span>
                <span>2026</span>
              </div>

            </div>

            {/* Floating decorative note */}
            <div className="hero-floating-note">
              <span className="floating-note-icon">✳</span>
              <div>
                <strong>Always learning</strong>
                <span>Always building</span>
              </div>
            </div>

          </div>
        </div>

        {/* Scroll indicator */}
        <div className="hero-scroll-indicator">
          <span />
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* =================================================
          11. ABOUT SECTION

          Dynamic setting:
          about_description

          Features:
          - Personal introduction
          - Education and focus areas
          - Contact link
      ================================================= */}

      <section className="about-modern section" id="about">
        <div className="container">

          <div className="about-modern-heading">
            <span className="eyebrow">A LITTLE ABOUT ME</span>
            <span className="about-section-number">
              01 — INTRODUCTION
            </span>
          </div>

          <div className="about-modern-grid">

            {/* About left heading */}
            <div className="about-modern-title">
              <h2>
                Curious by nature.
                <br />
                <span>Driven by ideas.</span>
              </h2>

              <div className="about-modern-mark">
                MI<span>.</span>
              </div>
            </div>

            {/* About description */}
            <div className="about-modern-content">

              <p className="about-modern-lead">
                I'm <strong>{name}</strong>, a Computer Science student
                passionate about technology and creating useful digital
                solutions.
              </p>

              <p>{aboutDescription}</p>

              {/* Personal information */}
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

              <a href="#contact" className="about-modern-link">
                Let's work together <span>↗</span>
              </a>

            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          12. SKILLS SECTION

          Supabase table:
          skills

          Features:
          - Dynamic skill categories
          - Skill names
          - Automatically grouped cards

          Add/edit skills through Admin Panel.
      ================================================= */}

      <section className="skills-modern section" id="skills">
        <div className="container">

          <div className="skills-modern-heading">
            <div>
              <span className="eyebrow">MY TOOLKIT</span>

              <h2>
                Skills & <span className="text-blue">Technologies.</span>
              </h2>

              <p>
                Tools, technologies and concepts I use while learning
                and building practical projects.
              </p>
            </div>

            <span className="skills-section-index">
              02 / EXPERTISE
            </span>
          </div>

          {/* Render skill category cards */}
          <div className="skills-modern-grid">

            {Object.entries(skillGroups).map(
              ([category, items], index) => (

                <article
                  className="skills-modern-card"
                  key={category}
                >

                  <div className="skills-card-top">
                    <span className="skills-card-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="skills-card-arrow">↗</span>
                  </div>

                  <h3>{category}</h3>

                  <p>
                    Technologies and concepts I am learning and practicing.
                  </p>

                  <div className="skills-modern-tags">
                    {items.map((skill) => (
                      <span key={skill.id}>
                        {skill.name}
                      </span>
                    ))}
                  </div>

                </article>

              ),
            )}

          </div>

          {/* Empty state when no skills exist */}
          {skills.length === 0 && (
            <p className="text-center text-secondary">
              Skills will appear here soon.
            </p>
          )}

          <div className="skills-modern-footer">
            <span>CONTINUOUSLY LEARNING</span>
            <span>BUILDING SKILLS THROUGH PRACTICE ↗</span>
          </div>

        </div>
      </section>

      {/* =================================================
          13. PROJECTS SECTION

          Supabase table:
          projects

          Features:
          - Featured projects only
          - Project images
          - Categories and status
          - Technology tags
          - GitHub and Live Preview links

          Manage projects from Admin Panel.
      ================================================= */}

      <section className="projects-modern section" id="projects">
        <div className="container">

          <div className="projects-modern-heading">
            <div>
              <span className="eyebrow">SELECTED WORK</span>

              <h2>
                Things I've <span className="text-blue">built.</span>
              </h2>

              <p>
                A collection of projects, experiments and practical
                solutions I have worked on.
              </p>
            </div>

            <span className="projects-index">
              03 / PORTFOLIO
            </span>
          </div>

          <div className="projects-modern-grid">

            {projects.filter((project) => project.featured).length > 0 ? (
              projects
                .filter((project) => project.featured)
                .map((project, index) => (

                  <article
                    className="projects-modern-card"
                    key={project.id}
                  >

                    {/* Project image or placeholder */}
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
                          <strong>
                            {String(index + 1).padStart(2, "0")}
                          </strong>
                        </div>
                      )}

                      <span className="project-image-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                    </div>

                    {/* Project details */}
                    <div className="projects-modern-info">

                      <div className="projects-modern-meta">
                        <span>
                          {project.category || "DEVELOPMENT"}
                        </span>

                        <span>
                          {project.status || "In Progress"}
                        </span>
                      </div>

                      <h3>{project.title}</h3>

                      <p>{project.description}</p>

                      {/* Project technologies */}
                      <div className="projects-modern-tags">
                        {(project.technologies || []).map(
                          (technology: string) => (
                            <span key={technology}>
                              {technology}
                            </span>
                          ),
                        )}
                      </div>

                      {/* Project external links */}
                      <div className="projects-modern-links">

                        {project.github_url && (
                          <a
                            href={project.github_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            GitHub <span>↗</span>
                          </a>
                        )}

                        {project.live_url && (
                          <a
                            href={project.live_url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Live Preview <span>↗</span>
                          </a>
                        )}

                      </div>
                    </div>
                  </article>

                ))
            ) : (
              <p className="text-secondary">
                Projects will appear here soon.
              </p>
            )}

          </div>
        </div>
      </section>

      {/* =================================================
          14. EDUCATION SECTION

          Supabase table:
          education

          Features:
          - Degree
          - Institution
          - Dates
          - Location
          - Description

          Manage academic records from Admin Panel.
      ================================================= */}

      {/* =================================================
          15. EXPERIENCE SECTION

          Supabase table:
          experience

          Features:
          - Role
          - Company
          - Dates
          - Location
          - Description

          Education and Experience share the same timeline layout.
      ================================================= */}

      <section className="journey-modern section" id="education">
        <div className="container">

          <div className="journey-modern-heading">
            <div>
              <span className="eyebrow">MY BACKGROUND</span>

              <h2>
                The learning <span className="text-blue">journey.</span>
              </h2>

              <p>
                My academic background and practical experiences
                that continue to shape my growth.
              </p>
            </div>

            <span className="journey-index">
              04 / JOURNEY
            </span>
          </div>

          <div className="journey-columns">

            {/* Education timeline */}
            <div className="journey-column">

              <div className="journey-column-heading">
                <span className="journey-heading-icon">ED</span>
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

                    <p className="journey-institution">
                      {item.institution}
                    </p>

                    {item.location && (
                      <p className="journey-location">
                        {item.location}
                      </p>
                    )}

                    {item.description && (
                      <p className="journey-description">
                        {item.description}
                      </p>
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

            {/* Experience timeline */}
            <div className="journey-column" id="experience">

              <div className="journey-column-heading">
                <span className="journey-heading-icon">EX</span>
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

                    <p className="journey-institution">
                      {item.company}
                    </p>

                    {item.location && (
                      <p className="journey-location">
                        {item.location}
                      </p>
                    )}

                    {item.description && (
                      <p className="journey-description">
                        {item.description}
                      </p>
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

      {/* =================================================
          16. CONTACT SECTION

          Component:
          ContactForm.tsx

          Features:
          - Contact email from Supabase
          - Location information
          - Contact form
          - Existing server action saves messages in Supabase

          IMPORTANT:
          Do not remove ContactForm component.
      ================================================= */}

      <section className="contact-modern section" id="contact">
        <div className="container">

          <div className="contact-modern-heading">
            <span className="eyebrow">GET IN TOUCH</span>
            <span className="contact-section-index">
              05 / CONTACT
            </span>
          </div>

          <div className="contact-modern-grid">

            {/* Contact information */}
            <div className="contact-modern-info">

              <h2>
                Have an idea?
                <br />
                <span>Let's talk.</span>
              </h2>

              <p className="contact-modern-description">
                Whether you have a project in mind, want to collaborate,
                or simply want to connect, my inbox is always open.
              </p>

              <div className="contact-details">

                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="contact-detail-item"
                  >
                    <span className="contact-detail-icon">✉</span>

                    <span>
                      <small>EMAIL ME AT</small>
                      <strong>{email}</strong>
                    </span>

                    <span className="contact-detail-arrow">↗</span>
                  </a>
                )}

                <div className="contact-detail-item">
                  <span className="contact-detail-icon">⌖</span>

                  <span>
                    <small>LOCATION</small>
                    <strong>Pakistan</strong>
                  </span>
                </div>

              </div>

              <div className="contact-availability">
                <span className="status-dot" />
                <span>OPEN TO NEW OPPORTUNITIES</span>
              </div>

            </div>

            {/* Existing Supabase contact form */}
            <div className="contact-modern-form">

              <div className="contact-form-heading">
                <span>01 — SEND A MESSAGE</span>
                <p>
                  Tell me a little about what you have in mind.
                </p>
              </div>

              <ContactForm />

            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          17. FOOTER SECTION

          Dynamic settings:
          footer_description
          footer_copyright

          Social links:
          github_url
          linkedin_url
          facebook_url
          instagram_url
          twitter_url
          youtube_url

          Navigation links are also dynamic where configured.
      ================================================= */}

      <footer className="footer-modern">
        <div className="container">

          <div className="footer-modern-main">

            {/* Footer brand and description */}
            <div className="footer-brand">

              <a href="#home" className="footer-logo">
                {name.split(" ")[0].toLowerCase()}
                <span>.</span>
              </a>

              <p>
                {settings.footer_description ||
                  "Building, learning and exploring the world of technology, one project at a time."}
              </p>

            </div>

            {/* Footer navigation */}
            <div className="footer-navigation">

              <span className="footer-label">EXPLORE</span>

              <a href="#home">
                {settings.nav_home_label || "Home"}
              </a>

              <a href="#about">
                {settings.nav_about_label || "About"}
              </a>

              <a href="#skills">
                {settings.nav_skills_label || "Skills"}
              </a>

              <a href="#projects">
                {settings.nav_projects_label || "Projects"}
              </a>

            </div>

            {/* Additional footer links */}
            <div className="footer-navigation">

              <span className="footer-label">MORE</span>

              <a href="#education">Education</a>
              <a href="#experience">Experience</a>
              <a href="#contact">Contact</a>

              {email && (
                <a href={`mailto:${email}`}>
                  Email me ↗
                </a>
              )}

            </div>

            {/* Footer contact CTA */}
            <div className="footer-connect">

              <span className="footer-label">HAVE A PROJECT?</span>

              <h3>
                Let's create something meaningful.
              </h3>

              <a
                href="#contact"
                className="footer-contact-link"
              >
                Get in touch <span>↗</span>
              </a>

            </div>

            {/* Dynamic social media links */}
            <div className="footer-social-links">

              {[
                { label: "GitHub", url: settings.github_url },
                { label: "LinkedIn", url: settings.linkedin_url },
                { label: "Facebook", url: settings.facebook_url },
                { label: "Instagram", url: settings.instagram_url },
                { label: "Twitter / X", url: settings.twitter_url },
                { label: "YouTube", url: settings.youtube_url },
              ]
                .filter((social) => social.url)
                .map((social) => (

                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {social.label} ↗
                  </a>

                ))}

            </div>

          </div>

          {/* Footer copyright and back-to-top */}
          <div className="footer-modern-bottom">

            <p>
              {settings.footer_copyright ||
                `© ${new Date().getFullYear()} ${name}. All rights reserved.`}
            </p>

            <a href="#home" className="footer-back-top">
              BACK TO TOP ↑
            </a>

            <span>DESIGNED WITH PURPOSE.</span>

          </div>
        </div>
      </footer>

    </main>
  );
}

// =======================================================
// 18. MAIN HOME COMPONENT
//
// Suspense handles the loading state while HomeContent
// fetches dynamic data from Supabase.
//
// IMPORTANT:
// Keep this default export for Next.js App Router.
// =======================================================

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
