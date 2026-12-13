"use client";

import { useState } from "react";
import Link from "next/link";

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
  siteName = "Muhammad Mubashir Irshad",
  navLabels = {},
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const brandName = siteName.trim() || "Muhammad Mubashir Irshad";

  const navItems = [
    { label: navLabels.home || "Home", href: "/#home" },
    { label: navLabels.about || "About", href: "/#about" },
    { label: navLabels.skills || "Skills", href: "/#skills" },
    { label: "Journey", href: "/#journey" },
    { label: navLabels.projects || "Projects", href: "/#projects" },
  ];

  return (
    <header className="modern-header">
      <nav className="modern-nav container">
        <Link
          href="/"
          className="modern-logo"
          onClick={() => setMenuOpen(false)}
        >
          {brandName}<span>.</span>
        </Link>

        <div className={`modern-nav-links ${menuOpen ? "menu-open" : ""}`}>
          {navItems.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              <i
                className={`bi ${
                  index === 0
                    ? "bi-house-door"
                    : index === 1
                      ? "bi-person"
                      : "bi-grid"
                }`}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          ))}

          <Link
            href="/#contact"
            className="modern-nav-cta"
            onClick={() => setMenuOpen(false)}
          >
            <i className="bi bi-chat-dots" aria-hidden="true" />
            <span>{navLabels.contact || "Let's Talk"}</span>
            <i className="bi bi-arrow-up-right" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          className={`modern-menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <i className="bi bi-x-lg" aria-hidden="true" />
          ) : (
            <i className="bi bi-list" aria-hidden="true" />
          )}
        </button>
      </nav>
    </header>
  );
}
