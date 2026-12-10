
"use client";

import { useState, useTransition } from "react";
import { markMessageRead, deleteMessage } from "./actions";

type Message = {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean | null;
  created_at: string | null;
};

type Props = {
  initialMessages: Message[];
  fetchError: string;
};

export default function MessagesManager({
  initialMessages,
  fetchError,
}: Props) {
  const [messages, setMessages] = useState(initialMessages);
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const unreadCount = messages.filter((item) => !item.is_read).length;

  const filteredMessages = messages.filter((item) => {
    if (filter === "unread") return !item.is_read;
    if (filter === "read") return item.is_read;
    return true;
  });

  function handleReadToggle(item: Message) {
    startTransition(async () => {
      const result = await markMessageRead(item.id, !item.is_read);

      if (!result.success) {
        setMessage(result.error || "Unable to update message.");
        return;
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === item.id
            ? { ...msg, is_read: !item.is_read }
            : msg
        )
      );

      if (selectedMessage?.id === item.id) {
        setSelectedMessage({
          ...item,
          is_read: !item.is_read,
        });
      }

      setMessage("Message status updated.");
    });
  }

  function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this message?")) {
      return;
    }

    startTransition(async () => {
      const result = await deleteMessage(id);

      if (!result.success) {
        setMessage(result.error || "Unable to delete message.");
        return;
      }

      setMessages((prev) => prev.filter((item) => item.id !== id));

      if (selectedMessage?.id === id) {
        setSelectedMessage(null);
      }

      setMessage("Message deleted successfully.");
    });
  }

  function openMessage(item: Message) {
    setSelectedMessage(item);

    if (!item.is_read) {
      handleReadToggle(item);
    }
  }

  return (
    <div className="container-fluid p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Contact Messages</h2>
          <p className="text-secondary mb-0">
            Manage messages received from your portfolio website.
          </p>
        </div>

        <div className="d-flex gap-2">
          <span className="badge bg-primary fs-6">
            {messages.length} Total
          </span>
          <span className="badge bg-danger fs-6">
            {unreadCount} Unread
          </span>
        </div>
      </div>

      {fetchError && (
        <div className="alert alert-danger">{fetchError}</div>
      )}

      {message && (
        <div className="alert alert-info">{message}</div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <h5 className="mb-0 fw-semibold">Inbox</h5>

          <select
            className="form-select"
            style={{ maxWidth: "180px" }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Messages</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Status</th>
                <th>Sender</th>
                <th>Subject</th>
                <th>Date</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredMessages.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-5 text-secondary">
                    No messages found.
                  </td>
                </tr>
              ) : (
                filteredMessages.map((item) => (
                  <tr
                    key={item.id}
                    className={!item.is_read ? "table-light fw-semibold" : ""}
                  >
                    <td>
                      <span
                        className={`badge ${
                          item.is_read ? "bg-secondary" : "bg-danger"
                        }`}
                      >
                        {item.is_read ? "Read" : "Unread"}
                      </span>
                    </td>

                    <td>
                      <div>{item.name}</div>
                      <small className="text-secondary">{item.email}</small>
                    </td>

                    <td>{item.subject || "No subject"}</td>

                    <td>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-2"
                        title="View message"
                        onClick={() => openMessage(item)}
                        disabled={isPending}
                      >
                        <i className="bi bi-eye"></i>
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        title="Delete message"
                        onClick={() => handleDelete(item.id)}
                        disabled={isPending}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedMessage && (
        <div
          className="modal d-block"
          tabIndex={-1}
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Message Details</h5>

                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setSelectedMessage(null)}
                />
              </div>

              <div className="modal-body">
                <div className="mb-3">
                  <small className="text-secondary">From</small>
                  <div className="fw-semibold">
                    {selectedMessage.name}
                  </div>
                  <a href={`mailto:${selectedMessage.email}`}>
                    {selectedMessage.email}
                  </a>
                </div>

                <div className="mb-3">
                  <small className="text-secondary">Subject</small>
                  <div className="fw-semibold">
                    {selectedMessage.subject || "No subject"}
                  </div>
                </div>

                <div className="mb-3">
                  <small className="text-secondary">Date</small>
                  <div>
                    {selectedMessage.created_at
                      ? new Date(selectedMessage.created_at).toLocaleString()
                      : "—"}
                  </div>
                </div>

                <hr />

                <div>
                  <small className="text-secondary">Message</small>
                  <p className="mt-2 mb-0" style={{ whiteSpace: "pre-wrap" }}>
                    {selectedMessage.message}
                  </p>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setSelectedMessage(null)}
                >
                  Close
                </button>

                <a
                  href={`mailto:${selectedMessage.email}`}
                  className="btn btn-primary"
                >
                  <i className="bi bi-reply me-1"></i>
                  Reply
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
