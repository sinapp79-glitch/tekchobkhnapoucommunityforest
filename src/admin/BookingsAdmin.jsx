import React, { useMemo, useState } from "react";
import {
  Search,
  Download,
  Trash2,
  Eye,
  Mail,
  Phone,
  CalendarDays,
  Users,
  MapPin,
  CalendarCheck,
  Clock,
} from "lucide-react";
import { bookingStats, deleteBooking, updateBooking } from "../lib/db";
import { fmtDate, fmtDateTime, toCsv, downloadFile } from "../lib/format";
import {
  Confirm,
  EmptyState,
  Modal,
  PageHeader,
  StatusBadge,
  useToast,
} from "./ui";

const TABS = ["all", "pending", "confirmed", "cancelled"];

export default function BookingsAdmin({ db }) {
  const toast = useToast();
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const stats = useMemo(() => bookingStats(db.bookings), [db.bookings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...db.bookings]
      .filter((b) => tab === "all" || b.status === tab)
      .filter((b) =>
        `${b.ref} ${b.name} ${b.email} ${b.destinationName} ${b.experience}`
          .toLowerCase()
          .includes(q)
      )
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [db.bookings, tab, query]);

  const counts = {
    all: stats.total,
    pending: stats.pending,
    confirmed: stats.confirmed,
    cancelled: stats.cancelled,
  };

  const current = detail
    ? db.bookings.find((b) => b.id === detail) || null
    : null;

  const setStatus = (b, status) => {
    updateBooking(b.id, { status });
    toast(`Booking ${b.ref} marked ${status}`);
  };

  const remove = () => {
    deleteBooking(confirming.id);
    if (detail === confirming.id) setDetail(null);
    setConfirming(null);
    toast(`Booking ${confirming.ref} deleted`, "info");
  };

  const exportCsv = () => {
    const rows = (filtered.length ? filtered : db.bookings).map((b) => ({
      Reference: b.ref,
      Guest: b.name,
      Email: b.email,
      Phone: b.phone || "",
      Destination: b.destinationName,
      Experience: b.experience,
      Visitors: b.guests,
      "Visit date": fmtDate(b.date),
      Status: b.status,
      Requested: fmtDate(b.createdAt),
      Notes: b.notes || "",
    }));
    if (!rows.length) return;
    downloadFile(
      `bookings-${tab}-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(
        Object.keys(rows[0]).map((k) => ({ key: k, label: k })),
        rows
      ),
      "text/csv;charset=utf-8"
    );
    toast(`Exported ${rows.length} booking(s)`);
  };

  return (
    <>
      <PageHeader
        eyebrow="RESERVATIONS"
        title="Bookings"
        text="Requests submitted from the website. Confirm, cancel or review each request."
      >
        <button
          className="btn btn-dark btn-small"
          onClick={exportCsv}
          disabled={!db.bookings.length}
        >
          <Download size={15} /> Export CSV
        </button>
      </PageHeader>

      <div className="admin-toolbar">
        <div className="search-box admin-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reference, guest, email or destination…"
          />
        </div>
        <div className="filter-pills admin-pills">
          {TABS.map((t) => (
            <button
              key={t}
              className={tab === t ? "selected" : ""}
              onClick={() => setTab(t)}
            >
              {t === "all" ? "All" : t.charAt(0).toUpperCase() + t.slice(1)}
              <span>{counts[t]}</span>
            </button>
          ))}
        </div>
      </div>

      <section className="panel">
        {filtered.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Guest</th>
                  <th>Destination</th>
                  <th>Visit</th>
                  <th>Visitors</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b.id}>
                    <td className="mono">{b.ref}</td>
                    <td>
                      <div className="guest-cell">
                        <span className="avatar">
                          {b.name
                            .split(" ")
                            .map((x) => x[0])
                            .join("")
                            .slice(0, 2)}
                        </span>
                        <div>
                          <b>{b.name}</b>
                          <small>{b.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="stacked">
                        <b>{b.destinationName || "—"}</b>
                        <small>{b.experience}</small>
                      </div>
                    </td>
                    <td>{fmtDate(b.date)}</td>
                    <td>{b.guests}</td>
                    <td>
                      <select
                        className={`status-select ${b.status}`}
                        value={b.status}
                        onChange={(e) => setStatus(b, e.target.value)}
                        aria-label={`Status for ${b.ref}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-action"
                          onClick={() => setDetail(b.id)}
                          title="View details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          className="icon-action danger"
                          onClick={() => setConfirming(b)}
                          title="Delete booking"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={CalendarCheck}
            title={query ? "No matching bookings" : "No bookings in this view"}
            text={
              query
                ? "Try another search term or clear the filters."
                : "New requests from the website will show up here."
            }
          />
        )}
      </section>

      {current && (
        <Modal
          title={`Booking ${current.ref}`}
          subtitle={`Requested ${fmtDateTime(current.createdAt)}`}
          onClose={() => setDetail(null)}
          footer={
            <>
              <button
                className="btn btn-outline btn-small"
                onClick={() => setConfirming(current)}
              >
                <Trash2 size={14} /> Delete
              </button>
              <div className="modal-foot-group">
                <a
                  className="btn btn-outline btn-small"
                  href={`mailto:${current.email}?subject=Your booking ${current.ref}`}
                >
                  <Mail size={14} /> Email guest
                </a>
                <button
                  className="btn btn-dark btn-small"
                  onClick={() => {
                    setStatus(current, "confirmed");
                    setDetail(null);
                  }}
                  disabled={current.status === "confirmed"}
                >
                  <CalendarCheck size={14} /> Confirm booking
                </button>
              </div>
            </>
          }
        >
          <div className="booking-detail">
            <div className="detail-top">
              <span className="avatar lg">
                {current.name
                  .split(" ")
                  .map((x) => x[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div>
                <h3>{current.name}</h3>
                <p>{current.email}</p>
              </div>
              <StatusBadge status={current.status} />
            </div>

            <div className="detail-grid">
              <div>
                <span>
                  <MapPin size={14} /> Destination
                </span>
                <b>{current.destinationName || "—"}</b>
              </div>
              <div>
                <span>
                  <CalendarDays size={14} /> Visit date
                </span>
                <b>{fmtDate(current.date)}</b>
              </div>
              <div>
                <span>
                  <Users size={14} /> Visitors
                </span>
                <b>{current.guests}</b>
              </div>
              <div>
                <span>
                  <Clock size={14} /> Experience
                </span>
                <b>{current.experience}</b>
              </div>
              <div>
                <span>
                  <Phone size={14} /> Phone
                </span>
                <b>{current.phone || "Not provided"}</b>
              </div>
              <div>
                <span>Status</span>
                <div className="status-buttons">
                  {["pending", "confirmed", "cancelled"].map((s) => (
                    <button
                      key={s}
                      className={`chip ${current.status === s ? "active" : ""}`}
                      onClick={() => setStatus(current, s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="detail-notes">
              <span>Guest notes</span>
              <p>{current.notes || "No additional notes were provided."}</p>
            </div>
          </div>
        </Modal>
      )}

      <Confirm
        open={!!confirming}
        title="Delete booking?"
        message={
          confirming
            ? `Booking ${confirming.ref} for ${confirming.name} will be permanently removed.`
            : ""
        }
        onCancel={() => setConfirming(null)}
        onConfirm={remove}
      />
    </>
  );
}
