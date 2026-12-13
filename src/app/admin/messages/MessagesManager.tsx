"use client";

import { useMemo, useState, useTransition } from "react";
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
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const unreadCount = messages.filter((item) => !item.is_read).length;
  const readCount = messages.length - unreadCount;

  const filteredMessages = useMemo(() => {
    const query = search.trim().toLowerCase();

    return messages.filter((item) => {
      const matchesFilter =
        filter === "unread"
          ? !item.is_read
          : filter === "read"
            ? Boolean(item.is_read)
            : true;

      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query) ||
        (item.subject || "").toLowerCase().includes(query) ||
        item.message.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [messages, filter, search]);

  const selectedVisibleCount = filteredMessages.filter((item) =>
    selectedIds.includes(item.id)
  ).length;

  const allVisibleSelected =
    filteredMessages.length > 0 &&
    selectedVisibleCount === filteredMessages.length;

  function toggleSelection(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  }

  function toggleSelectAll() {
    if (allVisibleSelected) {
      const visibleIds = new Set(filteredMessages.map((item) => item.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      setSelectedIds((prev) => [
        ...new Set([
          ...prev,
          ...filteredMessages.map((item) => item.id),
        ]),
      ]);
    }
  }

  function handleReadToggle(item: Message) {
    startTransition(async () => {
      const nextStatus = !item.is_read;
      const result = await markMessageRead(item.id, nextStatus);

      if (!result.success) {
        setMessage(result.error || "Unable to update message.");
        return;
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === item.id ? { ...msg, is_read: nextStatus } : msg
        )
      );

      if (selectedMessage?.id === item.id) {
        setSelectedMessage({ ...item, is_read: nextStatus });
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
      setSelectedIds((prev) => prev.filter((item) => item !== id));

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

  function handleBulkStatus(isRead: boolean) {
    const ids = selectedIds.filter((id) =>
      messages.some((item) => item.id === id)
    );

    if (!ids.length) return;

    startTransition(async () => {
      const results = await Promise.all(
        ids.map(async (id) => ({
          id,
          result: await markMessageRead(id, isRead),
        }))
      );

      const successfulIds = results
        .filter((item) => item.result.success)
        .map((item) => item.id);

      const failedCount = results.length - successfulIds.length;

      setMessages((prev) =>
        prev.map((item) =>
          successfulIds.includes(item.id)
            ? { ...item, is_read: isRead }
            : item
        )
      );

      if (
        selectedMessage &&
        successfulIds.includes(selectedMessage.id)
      ) {
        setSelectedMessage({ ...selectedMessage, is_read: isRead });
      }

      setSelectedIds((prev) =>
        prev.filter((id) => !successfulIds.includes(id))
      );

      setMessage(
        `${successfulIds.length} message(s) updated.` +
          (failedCount ? ` ${failedCount} failed.` : "")
      );
    });
  }

  function handleBulkDelete() {
    const ids = selectedIds.filter((id) =>
      messages.some((item) => item.id === id)
    );

    if (!ids.length) return;

    if (
      !confirm(
        `Are you sure you want to permanently delete ${ids.length} selected message(s)?`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const results = await Promise.all(
        ids.map(async (id) => ({
          id,
          result: await deleteMessage(id),
        }))
      );

      const successfulIds = results
        .filter((item) => item.result.success)
        .map((item) => item.id);

      const failedCount = results.length - successfulIds.length;

      setMessages((prev) =>
        prev.filter((item) => !successfulIds.includes(item.id))
      );

      setSelectedIds((prev) =>
        prev.filter((id) => !successfulIds.includes(id))
      );

      if (
        selectedMessage &&
        successfulIds.includes(selectedMessage.id)
      ) {
        setSelectedMessage(null);
      }

      setMessage(
        `${successfulIds.length} message(s) deleted.` +
          (failedCount ? ` ${failedCount} failed.` : "")
      );
    });
  }

  return (
    <div className="container-fluid p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
        <div>
          <span className="text-primary small fw-bold text-uppercase">
            Communication Center
          </span>
          <h2 className="fw-bold mb-1 mt-1">Contact Messages</h2>
          <p className="text-secondary mb-0">
            Manage and respond to messages received from your portfolio.
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <span className="badge bg-primary fs-6">{messages.length} Total</span>
          <span className="badge bg-danger fs-6">{unreadCount} Unread</span>
          <span className="badge bg-success fs-6">{readCount} Read</span>
        </div>
      </div>

      {fetchError && (
        <div className="alert alert-danger">{fetchError}</div>
      )}

      {message && (
        <div className="alert alert-info d-flex justify-content-between align-items-center gap-2">
          <span>{message}</span>
          <button
            type="button"
            className="btn-close"
            aria-label="Dismiss"
            onClick={() => setMessage("")}
          />
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white p-3">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div>
              <h5 className="mb-1 fw-bold">Inbox</h5>
              <small className="text-secondary">
                {filteredMessages.length} message(s) found
              </small>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <div className="input-group" style={{ minWidth: "230px" }}>
                <span className="input-group-text bg-light border-end-0">
                  <i className="bi bi-search"></i>
                </span>
                <input
                  type="search"
                  className="form-control bg-light border-start-0"
                  placeholder="Search messages..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select
                className="form-select"
                style={{ maxWidth: "160px" }}
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Messages</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </select>
            </div>
          </div>

          {selectedIds.length > 0 && (
            <div className="messages-bulk-toolbar mt-3 p-3 rounded-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div className="fw-semibold small">
                <i className="bi bi-check2-square me-2"></i>
                {selectedIds.length} selected
                <button
                  type="button"
                  className="btn btn-link btn-sm text-decoration-none ms-2 p-0"
                  onClick={() => setSelectedIds([])}
                  disabled={isPending}
                >
                  Clear selection
                </button>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success"
                  onClick={() => handleBulkStatus(true)}
                  disabled={isPending}
                >
                  <i className="bi bi-envelope-open me-1"></i>
                  Mark Read
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => handleBulkStatus(false)}
                  disabled={isPending}
                >
                  <i className="bi bi-envelope me-1"></i>
                  Mark Unread
                </button>

                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={handleBulkDelete}
                  disabled={isPending}
                >
                  <i className="bi bi-trash me-1"></i>
                  Delete Selected
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th className="ps-3" style={{ width: "45px" }}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    aria-label="Select all visible messages"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    disabled={isPending || filteredMessages.length === 0}
                  />
                </th>
                <th>Status</th>
                <th>Sender</th>
                <th>Subject</th>
                <th>Date</th>
                <th className="text-end pe-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredMessages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-5 text-secondary">
                    <i className="bi bi-inbox fs-1 d-block mb-2"></i>
                    {search
                      ? "No messages match your search."
                      : "No messages found."}
                  </td>
                </tr>
              ) : (
                filteredMessages.map((item) => (
                  <tr
                    key={item.id}
                    className={!item.is_read ? "table-light" : ""}
                  >
                    <td className="ps-3">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        aria-label={`Select message from ${item.name}`}
                        checked={selectedIds.includes(item.id)}
                        onChange={() => toggleSelection(item.id)}
                        disabled={isPending}
                      />
                    </td>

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
                      <div className="fw-semibold">{item.name}</div>
                      <small className="text-secondary">{item.email}</small>
                    </td>

                    <td>{item.subject || "No subject"}</td>

                    <td className="text-nowrap">
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="text-end pe-3 text-nowrap">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-2"
                        title="View message"
                        aria-label="View message"
                        onClick={() => openMessage(item)}
                        disabled={isPending}
                      >
                        <i className="bi bi-eye"></i>
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-secondary me-2"
                        title={item.is_read ? "Mark unread" : "Mark read"}
                        aria-label={item.is_read ? "Mark unread" : "Mark read"}
                        onClick={() => handleReadToggle(item)}
                        disabled={isPending}
                      >
                        <i
                          className={`bi ${
                            item.is_read ? "bi-envelope" : "bi-envelope-open"
                          }`}
                        ></i>
                      </button>

                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        title="Delete message"
                        aria-label="Delete message"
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

        <div className="card-footer bg-white py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
          <small className="text-secondary">
            Showing {filteredMessages.length} of {messages.length} messages
          </small>
          <small className="text-secondary">
            {selectedIds.length} selected
          </small>
        </div>
      </div>

      {selectedMessage && (
        <div
          className="modal d-block"
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          style={{ background: "rgba(0,0,0,0.5)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedMessage(null);
            }
          }}
        >
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <div>
                  <small className="text-primary fw-bold">
                    INBOX MESSAGE
                  </small>
                  <h5 className="modal-title fw-bold mt-1">
                    Message Details
                  </h5>
                </div>

                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setSelectedMessage(null)}
                />
              </div>

              <div className="modal-body">
                <div className="mb-3">
                  <small className="text-secondary">From</small>
                  <div className="fw-semibold">{selectedMessage.name}</div>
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

                <div className="mb-3">
                  <small className="text-secondary">Status</small>
                  <div>
                    <span
                      className={`badge ${
                        selectedMessage.is_read ? "bg-secondary" : "bg-danger"
                      }`}
                    >
                      {selectedMessage.is_read ? "Read" : "Unread"}
                    </span>
                  </div>
                </div>

                <hr />

                <div>
                  <small className="text-secondary">Message</small>
                  <p
                    className="mt-2 mb-0"
                    style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}
                  >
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
