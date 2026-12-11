import React, { useMemo } from "react";
import {
  CalendarCheck,
  Clock,
  MapPin,
  MessageCircle,
  TrendingUp,
  Download,
  ArrowRight,
  Plus,
  Images,
  Users,
} from "lucide-react";
import {
  bookingStats,
  monthlyBookings,
  updateBooking,
} from "../lib/db";
import { fmtDate, toCsv, downloadFile, statusLabel } from "../lib/format";
import { EmptyState, PageHeader, StatusBadge, useToast } from "./ui";

export default function Dashboard({ db, onOpen }) {
  const toast = useToast();
  const stats = useMemo(() => bookingStats(db.bookings), [db.bookings]);
  const months = useMemo(() => monthlyBookings(db.bookings, 12), [db.bookings]);
  const maxMonth = Math.max(1, ...months.map((m) => m.count));

  const topDestinations = useMemo(() => {
    const map = new Map();
    db.bookings.forEach((b) => {
      const key = b.destinationName || "Unassigned";
      const row = map.get(key) || { name: key, bookings: 0, guests: 0 };
      row.bookings += 1;
      row.guests += Number(b.guests) || 0;
      map.set(key, row);
    });
    return [...map.values()].sort((a, b) => b.bookings - a.bookings).slice(0, 4);
  }, [db.bookings]);

  const maxTop = Math.max(1, ...topDestinations.map((d) => d.bookings));

  const recent = useMemo(
    () =>
      [...db.bookings]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5),
    [db.bookings]
  );

  const exportBookings = () => {
    const rows = db.bookings.map((b) => ({
      Reference: b.ref,
      Guest: b.name,
      Email: b.email,
      Phone: b.phone || "",
      Destination: b.destinationName,
      Experience: b.experience,
      Visitors: b.guests,
      "Visit date": fmtDate(b.date),
      Status: statusLabel(b.status),
      Requested: fmtDate(b.createdAt),
      Notes: b.notes || "",
    }));
    downloadFile(
      `bookings-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(Object.keys(rows[0] || {}).map((k) => ({ key: k, label: k })), rows),
      "text/csv;charset=utf-8"
    );
    toast(`Exported ${rows.length} bookings to CSV`);
  };

  const unread = db.messages.filter((m) => !m.read).length;
  const activeDest = db.destinations.filter((d) => d.active !== false).length;

  const cards = [
    {
      label: "Total bookings",
      value: stats.total,
      icon: CalendarCheck,
      note:
        stats.newThisWeek > 0
          ? `${stats.newThisWeek} new in the last 7 days`
          : "No new requests this week",
      positive: stats.newThisWeek > 0,
    },
    {
      label: "Awaiting confirmation",
      value: stats.pending,
      icon: Clock,
      note: stats.pending ? "Needs your review" : "All requests handled",
      positive: stats.pending === 0,
    },
    {
      label: "Active destinations",
      value: activeDest,
      icon: MapPin,
      note: `${db.destinations.length} total, ${db.destinations.length - activeDest} hidden`,
      positive: true,
    },
    {
      label: "Unread messages",
      value: unread,
      icon: MessageCircle,
      note: unread ? "Reply from the Messages screen" : "Inbox is clear",
      positive: unread === 0,
    },
  ];

  return (
    <>
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Overview"
        text="Live numbers from this browser's database — bookings, destinations and messages."
      >
        <button className="btn btn-dark btn-small" onClick={exportBookings} disabled={!db.bookings.length}>
          <Download size={15} /> Export report
        </button>
      </PageHeader>

      <div className="stats-grid">
        {cards.map(({ label, value, icon: Icon, note, positive }) => (
          <div className="stat-card" key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <Icon size={19} />
            </div>
            <strong>{value}</strong>
            <small className={positive ? "" : "stat-warn"}>
              {positive ? <TrendingUp size={13} /> : <Clock size={13} />}
              {note}
            </small>
          </div>
        ))}
      </div>

      <div className="admin-panels">
        <section className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Booking requests by month</h3>
              <p>Last 12 months · {stats.total} requests in total</p>
            </div>
            <span className="panel-chip">{stats.guests} visitors</span>
          </div>
          <div className="bars" role="img" aria-label="Bookings per month">
            {months.map((m) => (
              <div className="bar-col" key={m.label + m.full} title={`${m.full}: ${m.count}`}>
                <span className="bar-value">{m.count > 0 ? m.count : ""}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ height: `${Math.max(3, (m.count / maxMonth) * 100)}%` }}
                  />
                </div>
                <span className="bar-label">{m.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h3>Quick actions</h3>
              <p>Common tasks</p>
            </div>
          </div>
          <button onClick={() => onOpen("Destinations")}>
            <span>
              <Plus />
            </span>
            <b>Add destination</b>
            <ArrowRight />
          </button>
          <button onClick={() => onOpen("Gallery")}>
            <span>
              <Images />
            </span>
            <b>Upload photos</b>
            <ArrowRight />
          </button>
          <button onClick={() => onOpen("Bookings")}>
            <span>
              <CalendarCheck />
            </span>
            <b>Manage bookings</b>
            <ArrowRight />
          </button>
        </section>
      </div>

      <div className="admin-panels admin-panels-even">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Top destinations</h3>
              <p>Ranked by booking requests</p>
            </div>
          </div>
          {topDestinations.length ? (
            <div className="top-list">
              {topDestinations.map((d) => (
                <div className="top-row" key={d.name}>
                  <div className="top-row-head">
                    <b>{d.name}</b>
                    <span>
                      {d.bookings} · {d.guests} <Users size={12} />
                    </span>
                  </div>
                  <div className="top-track">
                    <i style={{ width: `${(d.bookings / maxTop) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No bookings yet" text="Destinations appear here once visitors book." />
          )}
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Latest messages</h3>
              <p>From the public contact form</p>
            </div>
            <button className="text-link" onClick={() => onOpen("Messages")}>
              Inbox <ArrowRight size={14} />
            </button>
          </div>
          {db.messages.length ? (
            <div className="message-mini-list">
              {[...db.messages]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 3)
                .map((m) => (
                  <button
                    key={m.id}
                    className={`message-mini ${m.read ? "" : "unread"}`}
                    onClick={() => onOpen("Messages")}
                  >
                    <span className="avatar">
                      {m.name
                        .split(" ")
                        .map((x) => x[0])
                        .join("")
                        .slice(0, 2)}
                    </span>
                    <span className="message-mini-copy">
                      <b>{m.name}</b>
                      <small>{m.message}</small>
                    </span>
                    <span className="message-mini-date">{fmtDate(m.createdAt)}</span>
                  </button>
                ))}
            </div>
          ) : (
            <EmptyState title="Inbox is empty" text="Messages sent from the website land here." />
          )}
        </section>
      </div>

      <section className="panel bookings-panel">
        <div className="panel-heading">
          <div>
            <h3>Recent bookings</h3>
            <p>Latest visitor reservations</p>
          </div>
          <button className="text-link" onClick={() => onOpen("Bookings")}>
            See all <ArrowRight size={15} />
          </button>
        </div>
        {recent.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Guest</th>
                  <th>Destination</th>
                  <th>Visit date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((b) => (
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
                    <td>{b.destinationName}</td>
                    <td>{fmtDate(b.date)}</td>
                    <td>
                      <StatusBadge status={b.status} />
                    </td>
                    <td>
                      <select
                        className="status-select"
                        value={b.status}
                        onChange={(e) => {
                          updateBooking(b.id, { status: e.target.value });
                          toast(`Booking ${b.ref} set to ${e.target.value}`);
                        }}
                        aria-label={`Change status of ${b.ref}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={CalendarCheck}
            title="No bookings yet"
            text="Requests submitted from the website appear here immediately."
          />
        )}
      </section>
    </>
  );
}
