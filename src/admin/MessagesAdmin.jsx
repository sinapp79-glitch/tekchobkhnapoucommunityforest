import React, { useMemo, useState } from "react";
import {
  Mail,
  Trash2,
  MailOpen,
  MessageCircle,
  Reply,
  Search,
  Circle,
} from "lucide-react";
import { deleteMessage, updateMessage } from "../lib/db";
import { fmtDateTime, timeAgo } from "../lib/format";
import { Confirm, EmptyState, Modal, PageHeader, useToast } from "./ui";

export default function MessagesAdmin({ db }) {
  const toast = useToast();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [confirming, setConfirming] = useState(null);

  const unread = db.messages.filter((m) => !m.read).length;

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...db.messages]
      .filter((m) => filter === "all" || (filter === "unread" ? !m.read : m.read))
      .filter((m) => `${m.name} ${m.email} ${m.message}`.toLowerCase().includes(q))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [db.messages, filter, query]);

  const current = selected
    ? db.messages.find((m) => m.id === selected) || null
    : null;

  const openMessage = (m) => {
    setSelected(m.id);
    if (!m.read) updateMessage(m.id, { read: true });
  };

  const remove = () => {
    deleteMessage(confirming.id);
    if (selected === confirming.id) setSelected(null);
    setConfirming(null);
    toast("Message deleted", "info");
  };

  return (
    <>
      <PageHeader
        eyebrow="INBOX"
        title="Messages"
        text={
          unread
            ? `${unread} unread message${unread > 1 ? "s" : ""} from the website contact form.`
            : "All messages from the website contact form."
        }
      />

      <div className="admin-toolbar">
        <div className="search-box admin-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sender, email or message…"
          />
        </div>
        <div className="filter-pills admin-pills">
          {[
            ["all", "All", db.messages.length],
            ["unread", "Unread", unread],
            ["read", "Read", db.messages.length - unread],
          ].map(([value, label, count]) => (
            <button
              key={value}
              className={filter === value ? "selected" : ""}
              onClick={() => setFilter(value)}
            >
              {label}
              <span>{count}</span>
            </button>
          ))}
        </div>
      </div>

      <section className="panel">
        {list.length ? (
          <div className="message-list">
            {list.map((m) => (
              <article
                key={m.id}
                className={`message-row ${m.read ? "" : "unread"}`}
                onClick={() => openMessage(m)}
              >
                <span className="avatar">
                  {m.name
                    .split(" ")
                    .map((x) => x[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <div className="message-row-copy">
                  <div className="message-row-head">
                    <b>{m.name}</b>
                    <small>{m.email}</small>
                    <span>{timeAgo(m.createdAt)}</span>
                  </div>
                  <p>{m.message}</p>
                </div>
                {!m.read && <Circle size={8} className="unread-dot" fill="currentColor" />}
                <div className="row-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="icon-action"
                    title={m.read ? "Mark unread" : "Mark read"}
                    onClick={() =>
                      updateMessage(m.id, { read: !m.read }) &&
                      toast(m.read ? "Marked unread" : "Marked read", "info")
                    }
                  >
                    <MailOpen size={15} />
                  </button>
                  <button
                    className="icon-action danger"
                    title="Delete"
                    onClick={() => setConfirming(m)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={MessageCircle}
            title={query ? "No matching messages" : "No messages here"}
            text={
              query
                ? "Try a different search term."
                : "Messages sent from the contact page will appear here."
            }
          />
        )}
      </section>

      {current && (
        <Modal
          title={current.name}
          subtitle={`${current.email} · ${fmtDateTime(current.createdAt)}`}
          onClose={() => setSelected(null)}
          footer={
            <>
              <button
                className="btn btn-outline btn-small"
                onClick={() => setConfirming(current)}
              >
                <Trash2 size={14} /> Delete
              </button>
              <a
                className="btn btn-dark btn-small"
                href={`mailto:${current.email}?subject=Re: your message to Community Forest&body=${encodeURIComponent(
                  `\n\n---\n${current.name} wrote:\n${current.message}`
                )}`}
              >
                <Reply size={14} /> Reply by email
              </a>
            </>
          }
        >
          <div className="message-detail">
            <div className="message-meta">
              <span>
                <Mail size={14} /> {current.email}
              </span>
              <button
                className="chip"
                onClick={() =>
                  updateMessage(current.id, { read: !current.read })
                }
              >
                {current.read ? "Mark unread" : "Mark read"}
              </button>
            </div>
            <blockquote>{current.message}</blockquote>
          </div>
        </Modal>
      )}

      <Confirm
        open={!!confirming}
        title="Delete message?"
        message={
          confirming
            ? `The message from ${confirming.name} will be permanently removed.`
            : ""
        }
        onCancel={() => setConfirming(null)}
        onConfirm={remove}
      />
    </>
  );
}
