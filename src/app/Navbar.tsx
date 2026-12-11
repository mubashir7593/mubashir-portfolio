
"use client";

import { useState } from "react";

// Navbar component ki props
type NavbarProps = {
  siteName?: string;
  navLabels?: {
    home?: string;
    about?: string;
    skills?: string;
    projects?: string;
    education?: string;
    experience?: string;
    contact?: string;
  };
};

export default function Navbar({
  siteName = "Muhammad Mubashir",
  navLabels = {},
}: NavbarProps) {
  // Mobile menu open/close state
  const [menuOpen, setMenuOpen] = useState(false);

  // Full name display hoga, sirf pehla word nahi
  const brandName = siteName.trim() || "Muhammad Mubashir";

  // Navbar ke links
  const navItems = [
    { label: navLabels.home || "Home", href: "#home" },
    { label: navLabels.about || "About", href: "#about" },
    { label: navLabels.skills || "Skills", href: "#skills" },
    { label: navLabels.projects || "Projects", href: "#projects" },
    { label: navLabels.education || "Education", href: "#education" },
    { label: navLabels.experience || "Experience", href: "#experience" },
  ];

  return (
    <header className="modern-header">
      <nav className="modern-nav container">

        {/* Website ka brand name */}
        <a
          href="#home"
          className="modern-logo"
          onClick={() => setMenuOpen(false)}
        >
          {brandName}<span>.</span>
        </a>

        {/* Desktop aur mobile navigation links */}
        <div className={`modern-nav-links ${menuOpen ? "menu-open" : ""}`}>
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}

          {/* Contact button */}
          <a
            href="#contact"
            className="modern-nav-cta"
            onClick={() => setMenuOpen(false)}
          >
            {navLabels.contact || "Let's Talk"} <span>↗</span>
          </a>
        </div>

        {/* Mobile menu toggle button */}
        <button
          type="button"
          className={`modern-menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
        >
          <span />
          <span />
        </button>

      </nav>
    </header>
  );
}
