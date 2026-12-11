import React, { useMemo, useState } from "react";
import { Plus, Search, Pencil, Trash2, MapPin } from "lucide-react";
import {
  addDestination,
  deleteDestination,
  updateDestination,
} from "../lib/db";
import { fmtDate } from "../lib/format";
import {
  Confirm,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  useToast,
} from "./ui";

const TYPES = [
  "Forest & Wildlife",
  "Mountain & Nature",
  "Community & Culture",
  "Forest & Adventure",
  "Forest & Community",
  "Mountain & Adventure",
];

const blank = {
  name: "",
  kh: "",
  location: "",
  type: TYPES[0],
  img: "",
  desc: "",
  active: true,
};

export default function DestinationsAdmin({ db }) {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null); // null | {id?} form object
  const [confirming, setConfirming] = useState(null);
  const [errors, setErrors] = useState({});

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return db.destinations.filter((d) =>
      `${d.name} ${d.kh} ${d.location} ${d.type}`.toLowerCase().includes(q)
    );
  }, [db.destinations, query]);

  const bookingCount = (id) =>
    db.bookings.filter((b) => b.destinationId === id).length;

  const openCreate = () => {
    setErrors({});
    setEditing({ ...blank });
  };

  const openEdit = (d) => {
    setErrors({});
    setEditing({ ...d });
  };

  const save = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!editing.name.trim()) nextErrors.name = "Destination name is required.";
    if (!editing.location.trim()) nextErrors.location = "Location is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    if (editing.id) {
      updateDestination(editing.id, {
        name: editing.name.trim(),
        kh: editing.kh.trim(),
        location: editing.location.trim(),
        type: editing.type,
        img: editing.img.trim(),
        desc: editing.desc.trim(),
        active: editing.active,
      });
      toast(`“${editing.name}” updated`);
    } else {
      addDestination(editing);
      toast(`“${editing.name}” added to destinations`);
    }
    setEditing(null);
  };

  const remove = () => {
    const target = confirming;
    deleteDestination(target.id);
    setConfirming(null);
    toast(`“${target.name}” deleted`);
  };

  const set = (key) => (e) =>
    setEditing((prev) => ({
      ...prev,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  return (
    <>
      <PageHeader
        eyebrow="CONTENT"
        title="Destinations"
        text="Add, edit and publish the destinations shown on the public website."
      >
        <button className="btn btn-dark btn-small" onClick={openCreate}>
          <Plus size={15} /> Add destination
        </button>
      </PageHeader>

      <div className="admin-toolbar">
        <div className="search-box admin-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, location or type…"
          />
        </div>
        <span className="toolbar-meta">
          {list.length} of {db.destinations.length} destinations
        </span>
      </div>

      <section className="panel">
        {list.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Destination</th>
                  <th>Location</th>
                  <th>Type</th>
                  <th>Bookings</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <div className="dest-cell">
                        <img src={d.img} alt="" loading="lazy" />
                        <div>
                          <b>{d.name}</b>
                          <small>{d.kh}</small>
                          <em>Added {fmtDate(d.createdAt)}</em>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="inline-icon">
                        <MapPin size={13} /> {d.location}
                      </span>
                    </td>
                    <td>{d.type}</td>
                    <td>{bookingCount(d.id)}</td>
                    <td>
                      <button
                        className={`switch ${d.active !== false ? "on" : ""}`}
                        onClick={() =>
                          updateDestination(d.id, { active: d.active === false })
                        }
                        aria-pressed={d.active !== false}
                        title={d.active !== false ? "Visible on website" : "Hidden from website"}
                      >
                        <i />
                      </button>
                      <span className="switch-label">
                        {d.active !== false ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-action"
                          onClick={() => openEdit(d)}
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-action danger"
                          onClick={() => setConfirming(d)}
                          title="Delete"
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
            icon={MapPin}
            title={query ? "No matching destinations" : "No destinations yet"}
            text={
              query
                ? "Try a different search term."
                : "Add your first destination to show it on the website."
            }
            action={
              !query && (
                <button className="btn btn-dark btn-small" onClick={openCreate}>
                  <Plus size={15} /> Add destination
                </button>
              )
            }
          />
        )}
      </section>

      {editing && (
        <Modal
          title={editing.id ? "Edit destination" : "New destination"}
          subtitle={
            editing.id
              ? "Changes appear on the public website immediately."
              : "Visible on the website as soon as it is saved."
          }
          onClose={() => setEditing(null)}
          wide
          footer={
            <>
              <button
                className="btn btn-outline btn-small"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button className="btn btn-dark btn-small" onClick={save}>
                {editing.id ? "Save changes" : "Create destination"}
              </button>
            </>
          }
        >
          <form className="form-grid two" onSubmit={save}>
            <Field label="Name (English)" error={errors.name}>
              <input
                className="ui-input"
                value={editing.name}
                onChange={set("name")}
                placeholder="Prey Lang Community Forest"
              />
            </Field>
            <Field label="Name (Khmer)" hint="optional">
              <input
                className="ui-input"
                value={editing.kh}
                onChange={set("kh")}
                placeholder="ព្រៃសហគមន៍ព្រៃឡង់"
              />
            </Field>
            <Field label="Location" error={errors.location}>
              <input
                className="ui-input"
                value={editing.location}
                onChange={set("location")}
                placeholder="Northern Cambodia"
              />
            </Field>
            <Field label="Category">
              <select className="ui-input" value={editing.type} onChange={set("type")}>
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field
              label="Image URL"
              hint="Unsplash or any https:// image"
              full
            >
              <input
                className="ui-input"
                value={editing.img}
                onChange={set("img")}
                placeholder="https://images.unsplash.com/…"
              />
            </Field>
            {editing.img && (
              <div className="image-preview full">
                <img src={editing.img} alt="Destination preview" />
              </div>
            )}
            <Field label="Short description" full>
              <textarea
                className="ui-input"
                rows={3}
                value={editing.desc}
                onChange={set("desc")}
                placeholder="A short sentence shown on the destination card."
              />
            </Field>
            <label className="checkbox-row full">
              <input type="checkbox" checked={editing.active} onChange={set("active")} />
              <span>
                <b>Published</b>
                <small>Show this destination on the public website.</small>
              </span>
            </label>
            <button type="submit" hidden />
          </form>
        </Modal>
      )}

      <Confirm
        open={!!confirming}
        title="Delete destination?"
        message={
          confirming
            ? `“${confirming.name}” will be removed from the website. ${
                bookingCount(confirming.id)
                  ? `${bookingCount(confirming.id)} existing booking(s) will keep its name but lose the link.`
                  : "This cannot be undone."
              }`
            : ""
        }
        onCancel={() => setConfirming(null)}
        onConfirm={remove}
      />
    </>
  );
}
