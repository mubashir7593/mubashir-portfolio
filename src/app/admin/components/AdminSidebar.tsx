"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "../actions";

const links = [
  { name: "Overview", href: "/admin", icon: "bi-grid" },
  { name: "Projects", href: "/admin/projects", icon: "bi-folder" },
  { name: "Testimonials", href: "/admin/testimonials", icon: "bi-chat-quote" },
  { name: "Skills", href: "/admin/skills", icon: "bi-stars" },
  { name: "Education", href: "/admin/education", icon: "bi-mortarboard" },
  { name: "Experience", href: "/admin/experience", icon: "bi-briefcase" },
  { name: "Messages", href: "/admin/messages", icon: "bi-envelope" },
  { name: "Analytics", href: "/admin/analytics", icon: "bi-graph-up-arrow" },
  { name: "Media Library", href: "/admin/media", icon: "bi-images" },
  { name: "Activity Logs", href: "/admin/activity", icon: "bi-clock-history" },
  { name: "Security Center", href: "/admin/security", icon: "bi-shield-lock" },
  { name: "Settings", href: "/admin/settings", icon: "bi-gear" },
];

export default function AdminSidebar({
  name = "Admin",
  email = "Administrator",
}: {
  name?: string;
  email?: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <header className="admin-mobile-header">
        <div className="d-flex align-items-center gap-2">
          <div className="admin-brand-icon text-white">M</div>
          <strong className="text-dark">Portfolio CMS</strong>
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <i className={`bi ${open ? "bi-x-lg" : "bi-list"} fs-5`} />
        </button>
      </header>

      <div
        className={`admin-mobile-overlay ${open ? "show" : ""}`}
        onClick={() => setOpen(false)}
      />

      <aside className={`admin-sidebar ${open ? "open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">M</div>
          <div>
            <div className="fw-bold">Portfolio CMS</div>
            <small className="text-secondary">Admin Workspace</small>
          </div>
        </div>

        <nav className="admin-nav">
          <p className="admin-nav-label">MAIN MENU</p>

          {links.map((link) => {
            const active =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`admin-nav-link ${active ? "active" : ""}`}
              >
                <i className={`bi ${link.icon}`} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="admin-profile">
          <div className="admin-profile-info">
            <div className="admin-avatar">
              {(name || email || "A").charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-text">
              <p className="small fw-semibold">{name}</p>
              <p className="small text-secondary">{email}</p>
            </div>
          </div>

          <form action={logout}>
            <button type="submit" className="admin-logout">
              <i className="bi bi-box-arrow-left me-2" />
              Logout
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}

