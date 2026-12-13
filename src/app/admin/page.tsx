import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminSidebar from "./components/AdminSidebar";
import NotificationBell from "./components/NotificationBell";

const cards = [
  {
    title: "Projects",
    description: "Manage your portfolio projects and showcase your work.",
    icon: "bi-folder",
    color: "bg-primary-subtle text-primary",
    href: "/admin/projects",
  },
  {
    title: "Skills",
    description: "Organize your technical and professional skills.",
    icon: "bi-stars",
    color: "bg-purple-subtle text-purple",
    href: "/admin/skills",
  },
  {
    title: "Education",
    description: "Update your academic background and qualifications.",
    icon: "bi-mortarboard",
    color: "bg-warning-subtle text-warning-emphasis",
    href: "/admin/education",
  },
  {
    title: "Experience",
    description: "Manage your professional experience.",
    icon: "bi-briefcase",
    color: "bg-success-subtle text-success",
    href: "/admin/experience",
  },
  {
    title: "Messages",
    description: "View and manage your website contact messages.",
    icon: "bi-envelope",
    color: "bg-danger-subtle text-danger",
    href: "/admin/messages",
  },
  {
    title: "Site Settings",
    description: "Manage your website information and preferences.",
    icon: "bi-gear",
    color: "bg-secondary-subtle text-secondary",
    href: "/admin/settings",
  },
];

async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: admin } = await supabase
    .from("admin_profiles")
    .select("name")
    .eq("id", user.id)
    .maybeSingle();

  if (!admin) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  const [
    projects,
    skills,
    education,
    experience,
    messages,
    unreadMessages,
    recentMessages,
  ] = await Promise.all([
    supabase.from("projects").select("*", { count: "exact", head: true }),
    supabase.from("skills").select("*", { count: "exact", head: true }),
    supabase.from("education").select("*", { count: "exact", head: true }),
    supabase.from("experience").select("*", { count: "exact", head: true }),
    supabase.from("contact_messages").select("*", { count: "exact", head: true }),
    supabase
      .from("contact_messages")
      .select("*", { count: "exact", head: true })
      .eq("is_read", false),
    supabase
      .from("contact_messages")
      .select("id, name, email, subject, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const stats = [
    {
      title: "Total Projects",
      value: projects.count ?? 0,
      icon: "bi-folder",
      color: "bg-primary-subtle text-primary",
      href: "/admin/projects",
    },
    {
      title: "Total Skills",
      value: skills.count ?? 0,
      icon: "bi-stars",
      color: "bg-purple-subtle text-purple",
      href: "/admin/skills",
    },
    {
      title: "Education",
      value: education.count ?? 0,
      icon: "bi-mortarboard",
      color: "bg-warning-subtle text-warning-emphasis",
      href: "/admin/education",
    },
    {
      title: "Experience",
      value: experience.count ?? 0,
      icon: "bi-briefcase",
      color: "bg-success-subtle text-success",
      href: "/admin/experience",
    },
    {
      title: "Total Messages",
      value: messages.count ?? 0,
      icon: "bi-envelope",
      color: "bg-info-subtle text-info",
      href: "/admin/messages",
    },
    {
      title: "Unread Messages",
      value: unreadMessages.count ?? 0,
      icon: "bi-bell",
      color: "bg-danger-subtle text-danger",
      href: "/admin/messages",
    },
  ];

  const latestMessages = recentMessages.data ?? [];

  return (
    <div className="admin-shell">
      <AdminSidebar
        name={admin.name || "Administrator"}
        email={user.email || ""}
      />

      <main className="admin-main">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
          <div>
            <div className="small fw-bold text-primary">
              ADMINISTRATION / OVERVIEW
            </div>
            <h1 className="h2 fw-bold text-dark mt-2 mb-1">
              Dashboard
            </h1>
            <p className="text-secondary mb-0">
              Welcome back, {admin.name || "Administrator"}!
            </p>
          </div>

          <div className="d-flex align-items-center gap-3 align-self-start align-self-md-center">
            <NotificationBell
              initialNotifications={latestMessages}
              initialUnreadCount={unreadMessages.count ?? 0}
            />
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="btn btn-outline-primary"
            >
              <i className="bi bi-box-arrow-up-right me-2" />
              View Website
            </a>
          </div>
        </div>

        <section className="admin-welcome admin-welcome-enhanced mb-4">
          <div className="position-relative">
            <div className="small fw-semibold text-white-50">
              YOUR PERSONAL WORKSPACE
            </div>
            <h2 className="fw-bold mt-2 mb-2">
              Manage your portfolio with ease.
            </h2>
            <p className="mb-3 text-white-50">
              Your portfolio management center. Monitor your content,
              organize your work and stay updated with new messages.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <a href="/admin/projects" className="btn btn-light btn-sm fw-semibold">
                <i className="bi bi-plus-lg me-1" />
                Manage Projects
              </a>
              <a href="/admin/messages" className="btn btn-outline-light btn-sm">
                <i className="bi bi-inbox me-1" />
                Open Inbox
              </a>
            </div>
          </div>
          <div className="admin-welcome-decoration">
            <i className="bi bi-grid-1x2-fill" />
          </div>
        </section>

        <section className="mb-5">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
            <div>
              <h2 className="h5 fw-bold mb-1">Overview Statistics</h2>
              <p className="small text-secondary mb-0">
                Live record counts from your Supabase database.
              </p>
            </div>
            <span className="admin-live-label">
              <span className="admin-live-dot" />
              Database overview
            </span>
          </div>

          <div className="row g-3">
            {stats.map((stat) => (
              <div className="col-12 col-sm-6 col-xl-4" key={stat.title}>
                <a href={stat.href} className="admin-stat-card admin-stat-card-link p-4">
                  <div className="d-flex justify-content-between align-items-center gap-2">
                    <span className="text-secondary small fw-semibold">
                      {stat.title}
                    </span>
                    <div className={`admin-stat-icon ${stat.color}`}>
                      <i className={`bi ${stat.icon}`} />
                    </div>
                  </div>
                  <div className="display-6 fw-bold text-dark mt-3">
                    {stat.value}
                  </div>
                  <small className="text-secondary">
                    View records <i className="bi bi-arrow-up-right ms-1" />
                  </small>
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-recent-section mb-5">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              <h2 className="h5 fw-bold mb-1">Recent Messages</h2>
              <p className="small text-secondary mb-0">
                The latest messages received through your contact form.
              </p>
            </div>
            <a href="/admin/messages" className="btn btn-sm btn-outline-primary">
              View All Messages
              <i className="bi bi-arrow-right ms-2" />
            </a>
          </div>

          <div className="admin-recent-card">
            {recentMessages.error ? (
              <div className="p-4 text-secondary">
                Unable to load recent messages. Please visit the Messages section.
              </div>
            ) : latestMessages.length === 0 ? (
              <div className="admin-empty-state">
                <i className="bi bi-inbox" />
                <h3 className="h6 fw-bold mt-3">No messages yet</h3>
                <p className="text-secondary small mb-0">
                  New contact form messages will appear here.
                </p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table admin-recent-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Sender</th>
                      <th>Subject</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestMessages.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="fw-semibold text-dark">
                            {item.name}
                          </div>
                          <small className="text-secondary">
                            {item.email}
                          </small>
                        </td>
                        <td>{item.subject || "No subject"}</td>
                        <td className="text-secondary small">
                          {item.created_at
                            ? new Date(item.created_at).toLocaleDateString("en-PK")
                            : "—"}
                        </td>
                        <td>
                          <span className={`admin-message-status ${item.is_read ? "read" : "unread"}`}>
                            {item.is_read ? "Read" : "Unread"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="mb-3">
            <h2 className="h5 fw-bold mb-1">Content Management</h2>
            <p className="small text-secondary mb-0">
              Manage different sections of your portfolio.
            </p>
          </div>

          <div className="row g-3">
            {cards.map((card) => (
              <div className="col-12 col-md-6 col-xl-4" key={card.title}>
                <a href={card.href} className="admin-management-card">
                  <div className={`admin-card-icon ${card.color}`}>
                    <i className={`bi ${card.icon}`} />
                  </div>
                  <h3 className="h6 fw-bold mt-4 mb-2">
                    {card.title}
                  </h3>
                  <p className="admin-card-description mb-0">
                    {card.description}
                  </p>
                  <div className="admin-card-action">
                    Manage {card.title}
                    <i className="bi bi-arrow-right ms-2" />
                  </div>
                </a>
              </div>
            ))}
          </div>
        </section>

        <footer className="admin-footer">
          © 2026 Muhammad Mubashir Irshad. All rights reserved.
        </footer>
      </main>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense
      fallback={
        <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light text-secondary">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
