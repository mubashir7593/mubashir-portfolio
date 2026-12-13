import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import AdminSidebar from "../components/AdminSidebar";

type ActivityLog = {
  id: string;
  admin_id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  created_at: string;
};

function actionClass(action: string) {
  switch (action) {
    case "CREATE": return "activity-badge activity-create";
    case "UPDATE": return "activity-badge activity-update";
    case "DELETE": return "activity-badge activity-delete";
    case "UPLOAD": return "activity-badge activity-upload";
    case "MARK_READ":
    case "READ": return "activity-badge activity-read";
    case "MARK_UNREAD": return "activity-badge activity-unread";
    default: return "activity-badge";
  }
}

async function ActivityLogsContent() {
  await connection();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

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

  const { data, error } = await supabase
    .from("activity_logs")
    .select("id, admin_id, action, entity_type, entity_id, description, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const logs = (data ?? []) as ActivityLog[];

  return (
    <div className="admin-shell">
      <AdminSidebar
        name={admin.name || "Admin"}
        email={user.email || "Administrator"}
      />

      <main className="admin-main">
        <div className="activity-page">
          <div className="activity-heading">
            <div>
              <span className="activity-eyebrow">ADMINISTRATION</span>
              <h1>Activity Logs</h1>
              <p>Track administrative actions performed in your portfolio CMS.</p>
            </div>
            <div className="activity-total">
              <strong>{logs.length}</strong>
              <span>Recent activities</span>
            </div>
          </div>

          {error ? (
            <div className="alert alert-danger">
              Unable to load activity logs: {error.message}
            </div>
          ) : logs.length === 0 ? (
            <div className="activity-empty">
              <div className="activity-empty-icon">
                <i className="bi bi-clock-history" />
              </div>
              <h3>No activities yet</h3>
              <p>Successful admin actions will appear here automatically.</p>
            </div>
          ) : (
            <div className="activity-card">
              <div className="activity-card-header">
                <div>
                  <h2>Recent Activity</h2>
                  <p>Your latest 100 recorded administrative actions</p>
                </div>
                <i className="bi bi-shield-check" />
              </div>

              <div className="table-responsive">
                <table className="table activity-table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Activity</th>
                      <th>Action</th>
                      <th>Module</th>
                      <th>Admin</th>
                      <th>Date &amp; Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id}>
                        <td>
                          <div className="activity-description">
                            {log.description}
                          </div>
                          {log.entity_id && (
                            <small className="text-secondary">
                              ID: {log.entity_id}
                            </small>
                          )}
                        </td>
                        <td>
                          <span className={actionClass(log.action)}>
                            {log.action.replaceAll("_", " ")}
                          </span>
                        </td>
                        <td className="text-capitalize">{log.entity_type}</td>
                        <td>
                          <span className="activity-admin">
                            {log.admin_id.slice(0, 8)}
                          </span>
                        </td>
                        <td>
                          <span className="activity-date">
                            {new Date(log.created_at).toLocaleString("en-PK", {
                              dateStyle: "medium",
                              timeStyle: "short",
                              timeZone: "Asia/Karachi",
                            })}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function ActivityLogsPage() {
  return (
    <Suspense
      fallback={
        <div className="admin-shell">
          <div className="admin-main">
            <div className="activity-page">
              <div className="activity-empty">
                <div className="activity-empty-icon">
                  <i className="bi bi-arrow-repeat" />
                </div>
                <h3>Loading Activity Logs...</h3>
                <p>Please wait while your activity history loads.</p>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <ActivityLogsContent />
    </Suspense>
  );
}