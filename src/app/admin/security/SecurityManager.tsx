"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  email: string;
  userId: string;
  adminName: string;
  activityLogsAvailable: boolean;
};

export default function SecurityManager({
  email,
  userId,
  adminName,
  activityLogsAvailable,
}: Props) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handlePasswordChange(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError("Your new password must be different from the current password.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user || user.email !== email) {
        setError("Your admin session could not be verified. Please sign in again.");
        return;
      }

      const { error: verifyError } =
        await supabase.auth.signInWithPassword({
          email,
          password: currentPassword,
        });

      if (verifyError) {
        setError("Current password is incorrect.");
        return;
      }

      const { error: updateError } =
        await supabase.auth.updateUser({
          password: newPassword,
        });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccess("Your password has been updated successfully.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="security-content">
      <div className="security-overview-grid">
        <div className="security-overview-card">
          <div className="security-overview-icon security-blue">
            <i className="bi bi-person-badge" />
          </div>
          <div>
            <span>ADMIN ACCOUNT</span>
            <strong>{adminName}</strong>
            <small>{email}</small>
          </div>
        </div>

        <div className="security-overview-card">
          <div className="security-overview-icon security-green">
            <i className="bi bi-shield-check" />
          </div>
          <div>
            <span>AUTHENTICATION</span>
            <strong>Verified</strong>
            <small>Supabase authenticated session</small>
          </div>
        </div>
      </div>

      <section className="security-panel">
        <div className="security-panel-header">
          <div className="security-panel-title">
            <div className="security-panel-icon">
              <i className="bi bi-key" />
            </div>
            <div>
              <h2>Password Management</h2>
              <p>Change your administrator account password securely.</p>
            </div>
          </div>
          <span className="security-tag">ACCOUNT SECURITY</span>
        </div>

        <div className="security-panel-body">
          <form onSubmit={handlePasswordChange}>
            <div className="security-form-grid">
              <div className="security-field security-field-full">
                <label htmlFor="current-password">Current Password</label>
                <input
                  id="current-password"
                  type="password"
                  className="form-control"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="Enter your current password"
                  required
                />
              </div>

              <div className="security-field">
                <label htmlFor="new-password">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  className="form-control"
                  autoComplete="new-password"
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Minimum 8 characters"
                  required
                />
              </div>

              <div className="security-field">
                <label htmlFor="confirm-password">Confirm New Password</label>
                <input
                  id="confirm-password"
                  type="password"
                  className="form-control"
                  autoComplete="new-password"
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter new password"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="security-feedback security-feedback-error" role="alert">
                <i className="bi bi-exclamation-circle" />
                {error}
              </div>
            )}

            {success && (
              <div className="security-feedback security-feedback-success" role="status">
                <i className="bi bi-check-circle" />
                {success}
              </div>
            )}

            <div className="security-form-footer">
              <p>
                <i className="bi bi-info-circle me-2" />
                Your current password is verified before the update.
              </p>
              <button type="submit" className="security-submit" disabled={loading}>
                <i className={`bi ${loading ? "bi-arrow-repeat" : "bi-shield-lock"} me-2`} />
                {loading ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </section>

      <section className="security-panel">
        <div className="security-panel-header">
          <div className="security-panel-title">
            <div className="security-panel-icon">
              <i className="bi bi-clipboard-check" />
            </div>
            <div>
              <h2>Security Checklist</h2>
              <p>Current security configuration checks.</p>
            </div>
          </div>
        </div>

        <div className="security-check-list">
          <div className="security-check-item">
            <div className="security-check-icon">
              <i className="bi bi-check-lg" />
            </div>
            <div>
              <strong>Authenticated Admin</strong>
              <p>Your account has an active authenticated session.</p>
            </div>
            <span className="security-status-good">Verified</span>
          </div>

          <div className="security-check-item">
            <div className="security-check-icon">
              <i className="bi bi-check-lg" />
            </div>
            <div>
              <strong>Admin Authorization</strong>
              <p>Your account exists in the admin_profiles table.</p>
            </div>
            <span className="security-status-good">Verified</span>
          </div>

          <div className="security-check-item">
            <div className={`security-check-icon ${activityLogsAvailable ? "" : "security-check-warning"}`}>
              <i className={`bi ${activityLogsAvailable ? "bi-check-lg" : "bi-exclamation-lg"}`} />
            </div>
            <div>
              <strong>Activity Logging</strong>
              <p>Administrative activity history availability.</p>
            </div>
            <span className={activityLogsAvailable ? "security-status-good" : "security-status-warning"}>
              {activityLogsAvailable ? "Available" : "Needs attention"}
            </span>
          </div>

          <div className="security-check-item">
            <div className="security-check-icon">
              <i className="bi bi-lock" />
            </div>
            <div>
              <strong>Password Protection</strong>
              <p>Password changes require current-password verification.</p>
            </div>
            <span className="security-status-good">Enabled</span>
          </div>
        </div>
      </section>

      <section className="security-panel security-account-panel">
        <div className="security-panel-header">
          <div className="security-panel-title">
            <div className="security-panel-icon">
              <i className="bi bi-person-lock" />
            </div>
            <div>
              <h2>Account Information</h2>
              <p>Identity information for your current admin account.</p>
            </div>
          </div>
        </div>

        <div className="security-account-details">
          <div>
            <span>Admin Email</span>
            <strong>{email}</strong>
          </div>
          <div>
            <span>Admin User ID</span>
            <strong className="security-user-id">{userId}</strong>
          </div>
          <div>
            <span>Account Status</span>
            <strong className="security-account-active">
              <i className="bi bi-circle-fill" /> Active
            </strong>
          </div>
        </div>
      </section>

      <div className="security-notice">
        <i className="bi bi-info-circle" />
        <p>
          This page reports the current authenticated account and available
          checks. It does not claim to show other devices, IP history, or
          sessions that Supabase does not expose here.
        </p>
      </div>
    </div>
  );
}