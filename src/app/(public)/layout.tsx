
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Navbar from "../Navbar";
import AnalyticsTracker from "./AnalyticsTracker";

// Public website ka shared layout.
// Is layout mein Navbar aur Footer har public page par show honge.

async function PublicLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  // Dynamic Supabase data fetch karne ke liye
  await connection();

  const supabase = await createClient();

  // Website ki tamam settings fetch karna
  const { data: settingsData } = await supabase
    .from("site_settings")
    .select("*");

  // Settings ko key-value object mein convert karna
  const settings = (settingsData || []).reduce(
    (acc, item) => {
      acc[item.key] = item.value;
      return acc;
    },
    {} as Record<string, string>,
  );

  // Website name aur contact email
  const name =
    settings.site_name || "Muhammad Mubashir Irshad";

  const email = settings.contact_email || "";

  return (
    <>
      {/* =========================================
          1. SHARED NAVBAR
          ========================================= */}

      <AnalyticsTracker />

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

      {/* =========================================
          2. CURRENT PAGE CONTENT
          Home, About, Skills, Projects, etc.
          ========================================= */}

      {children}

      {/* =========================================
          3. SHARED FOOTER
          ========================================= */}

      <footer className="footer-modern">
        <div className="container">

          <div className="footer-modern-main">

            {/* Footer brand and description */}
            <div className="footer-brand">

              <a href="/#home" className="footer-logo">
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

              <a href="/#home">
                {settings.nav_home_label || "Home"}
              </a>

              <a href="/#about">
                {settings.nav_about_label || "About"}
              </a>

              <a href="/about#skills">
                {settings.nav_skills_label || "Skills"}
              </a>

              <a href="/#projects">
                {settings.nav_projects_label || "Projects"}
              </a>

            </div>

            {/* Additional footer links */}
            <div className="footer-navigation">

              <span className="footer-label">MORE</span>

              <a href="/about#education">Education</a>

              <a href="/about#experience">Experience</a>

              <a href="/#contact">Contact</a>

              {email && (
                <a href={`mailto:${email}`}>
                  Email me <i className="bi bi-arrow-up-right" aria-hidden="true" />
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
                href="/#contact"
                className="footer-contact-link"
              >
                Get in touch <span><i className="bi bi-arrow-up-right" aria-hidden="true" /></span>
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
                    <i
  className={`bi ${
    social.label === "GitHub" ? "bi-github" :
    social.label === "LinkedIn" ? "bi-linkedin" :
    social.label === "Facebook" ? "bi-facebook" :
    social.label === "Instagram" ? "bi-instagram" :
    social.label === "Twitter / X" ? "bi-twitter-x" :
    "bi-youtube"
  }`}
  aria-hidden="true"
/>
{social.label}
<i className="bi bi-arrow-up-right" aria-hidden="true" />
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

            <a href="/#home" className="footer-back-top">
              BACK TO TOP <i className="bi bi-arrow-up" aria-hidden="true" />
            </a>

            <span>DESIGNED WITH PURPOSE.</span>

          </div>

        </div>
      </footer>
    </>
  );
}

// Main public layout
// Suspense handles dynamic Supabase data fetching.
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-vh-100 d-flex justify-content-center align-items-center">
          Loading portfolio...
        </div>
      }
    >
      <PublicLayoutContent>{children}</PublicLayoutContent>
    </Suspense>
  );
}
