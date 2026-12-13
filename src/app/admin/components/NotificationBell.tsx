"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { markMessageRead } from "../messages/actions";

type Notification = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  is_read: boolean | null;
  created_at: string | null;
};

export default function NotificationBell({
  initialNotifications,
  initialUnreadCount,
}: {
  initialNotifications: Notification[];
  initialUnreadCount: number;
}) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [isOpen, setIsOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleMarkRead(item: Notification) {
    if (item.is_read) return;

    startTransition(async () => {
      const result = await markMessageRead(item.id, true);

      if (!result.success) {
        setFeedback(result.error || "Unable to update notification.");
        return;
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === item.id
            ? { ...notification, is_read: true }
            : notification
        )
      );

      setUnreadCount((count) => Math.max(0, count - 1));
      setFeedback("Notification marked as read.");
    });
  }

  return (
    <div className="admin-notification-wrapper">
      <button
        type="button"
        className="admin-notification-trigger"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen((open) => !open);
          setFeedback("");
        }}
      >
        <i className="bi bi-bell" />
        {unreadCount > 0 && (
          <span className="admin-notification-count">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            className="admin-notification-backdrop"
            aria-label="Close notifications"
            onClick={() => setIsOpen(false)}
          />

          <div className="admin-notification-dropdown">
            <div className="admin-notification-heading">
              <div>
                <h3>Notifications</h3>
                <p>{unreadCount} unread messages</p>
              </div>
              <button
                type="button"
                className="admin-notification-close"
                aria-label="Close"
                onClick={() => setIsOpen(false)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            {feedback && (
              <div className="px-3 pt-2 small text-primary" role="status">
                {feedback}
              </div>
            )}

            {notifications.length === 0 ? (
              <div className="admin-notification-empty">
                <i className="bi bi-bell-slash" />
                <p>No notifications yet.</p>
              </div>
            ) : (
              <div className="admin-notification-list">
                {notifications.map((item) => (
                  <div
                    className={`admin-notification-item ${
                      !item.is_read ? "unread" : ""
                    }`}
                    key={item.id}
                  >
                    <div className="admin-notification-item-icon">
                      <i className="bi bi-envelope" />
                    </div>

                    <div className="admin-notification-item-content">
                      <div className="d-flex justify-content-between gap-2">
                        <strong>{item.name}</strong>
                        {!item.is_read && (
                          <span className="admin-notification-unread-dot" />
                        )}
                      </div>

                      <p>{item.subject || "New contact message"}</p>

                      <small>
                        {item.created_at
                          ? new Date(item.created_at).toLocaleString("en-PK")
                          : "Date unavailable"}
                      </small>

                      {!item.is_read && (
                        <button
                          type="button"
                          className="admin-notification-read"
                          onClick={() => handleMarkRead(item)}
                          disabled={isPending}
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Link
              href="/admin/messages"
              className="admin-notification-footer"
              onClick={() => setIsOpen(false)}
            >
              Open message inbox
              <i className="bi bi-arrow-right" />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
