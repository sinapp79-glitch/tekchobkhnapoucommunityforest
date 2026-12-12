import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Link2,
  ListTree,
} from "lucide-react";
import {
  addNavItem,
  deleteNavItem,
  moveNavItem,
  updateNavItem,
} from "../lib/db";
import {
  Confirm,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  useToast,
} from "./ui";

export const SECTION_OPTIONS = [
  ["home", "Home"],
  ["about", "About us"],
  ["destinations", "Destinations"],
  ["experiences", "Experiences"],
  ["gallery", "Gallery"],
  ["reviews", "Reviews"],
  ["faq", "FAQ"],
  ["contact", "Contact"],
];

const blank = {
  label: "",
  kh: "",
  kind: "section",
  target: "home",
  active: true,
};

export default function NavigationAdmin({ db }) {
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [errors, setErrors] = useState({});

  const list = db.navigation;

  const openCreate = () => {
    setErrors({});
    setEditing({ ...blank });
  };

  const openEdit = (item) => {
    setErrors({});
    setEditing({ ...item });
  };

  const set = (key) => (e) =>
    setEditing((prev) => {
      const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
      const next = { ...prev, [key]: value };
      if (key === "kind") next.target = value === "url" ? "" : "home";
      return next;
    });

  const sectionLabel = (id) =>
    SECTION_OPTIONS.find(([value]) => value === id)?.[1] || id;

  const save = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!editing.label.trim()) nextErrors.label = "Menu label is required.";
    if (!editing.target.trim()) {
      nextErrors.target =
        editing.kind === "url" ? "Enter a link URL." : "Choose a section.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      label: editing.label.trim(),
      kh: editing.kh.trim(),
      kind: editing.kind,
      target: editing.target.trim(),
      active: editing.active,
    };

    if (
      payload.kind === "url" &&
      !/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(payload.target)
    ) {
      payload.target = `https://${payload.target}`;
    }

    if (editing.id) {
      updateNavItem(editing.id, payload);
      toast(`“${payload.label}” updated`);
    } else {
      addNavItem(payload);
      toast(`“${payload.label}” added to the menu`);
    }
    setEditing(null);
  };

  const remove = () => {
    const target = confirming;
    deleteNavItem(target.id);
    setConfirming(null);
    toast(`“${target.label}” removed from the menu`);
  };

  return (
    <>
      <PageHeader
        eyebrow="SITE CONTENT"
        title="Navigation menu"
        text="Add, rename, reorder or hide the links in the public header and footer. Each link can point to a built-in section or any URL."
      >
        <button className="btn btn-dark btn-small" onClick={openCreate}>
          <Plus size={15} /> Add menu item
        </button>
      </PageHeader>

      <div className="admin-toolbar">
        <div className="nav-manager-note">
          <ListTree size={16} />
          <span>
            Drag-free ordering: use the arrows to move links. Hidden items stay saved but are not shown on the website.
          </span>
        </div>
        <span className="toolbar-meta">
          {list.filter((n) => n.active !== false).length} of {list.length} visible
        </span>
      </div>

      <section className="panel">
        {list.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Menu label</th>
                  <th>Points to</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((item, index) => (
                  <tr key={item.id}>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-action"
                          onClick={() => moveNavItem(item.id, -1)}
                          disabled={index === 0}
                          title="Move up"
                        >
                          <ArrowUp size={15} />
                        </button>
                        <button
                          className="icon-action"
                          onClick={() => moveNavItem(item.id, 1)}
                          disabled={index === list.length - 1}
                          title="Move down"
                        >
                          <ArrowDown size={15} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="nav-cell">
                        <b>{item.label}</b>
                        <small>{item.kh || "—"}</small>
                      </div>
                    </td>
                    <td>
                      <span className="inline-icon">
                        <Link2 size={13} />
                        {item.kind === "url"
                          ? item.target
                          : `Section: ${sectionLabel(item.target)}`}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`switch ${item.active !== false ? "on" : ""}`}
                        onClick={() =>
                          updateNavItem(item.id, { active: item.active === false })
                        }
                        aria-pressed={item.active !== false}
                        title={
                          item.active !== false
                            ? "Visible on website"
                            : "Hidden from website"
                        }
                      >
                        <i />
                      </button>
                      <span className="switch-label">
                        {item.active !== false ? "Live" : "Hidden"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-action"
                          onClick={() => openEdit(item)}
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="icon-action danger"
                          onClick={() => setConfirming(item)}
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
            icon={ListTree}
            title="No menu links yet"
            text="Add your first menu item to build the public navigation."
            action={
              <button className="btn btn-dark btn-small" onClick={openCreate}>
                <Plus size={15} /> Add menu item
              </button>
            }
          />
        )}
      </section>

      {editing && (
        <Modal
          title={editing.id ? "Edit menu item" : "New menu item"}
          subtitle="Changes appear in the public header and footer immediately."
          onClose={() => setEditing(null)}
          footer={
            <>
              <button
                className="btn btn-outline btn-small"
                onClick={() => setEditing(null)}
              >
                Cancel
              </button>
              <button className="btn btn-dark btn-small" onClick={save}>
                {editing.id ? "Save changes" : "Create menu item"}
              </button>
            </>
          }
        >
          <form className="form-grid two" onSubmit={save}>
            <Field label="Label (English)" error={errors.label}>
              <input
                className="ui-input"
                value={editing.label}
                onChange={set("label")}
                placeholder="Destinations"
              />
            </Field>
            <Field label="Label (Khmer)" hint="optional">
              <input
                className="ui-input"
                value={editing.kh}
                onChange={set("kh")}
                placeholder="គោលដៅ"
              />
            </Field>
            <Field label="Link type">
              <select className="ui-input" value={editing.kind} onChange={set("kind")}>
                <option value="section">Section on this page</option>
                <option value="url">Custom URL</option>
              </select>
            </Field>
            {editing.kind === "url" ? (
              <Field label="URL" error={errors.target} hint="https:// or /">
                <input
                  className="ui-input"
                  value={editing.target}
                  onChange={set("target")}
                  placeholder="https://example.com"
                />
              </Field>
            ) : (
              <Field label="Section" error={errors.target}>
                <select
                  className="ui-input"
                  value={editing.target}
                  onChange={set("target")}
                >
                  {SECTION_OPTIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </Field>
            )}
            <label className="checkbox-row full">
              <input type="checkbox" checked={editing.active} onChange={set("active")} />
              <span>
                <b>Visible</b>
                <small>Show this link in the public navigation.</small>
              </span>
            </label>
            <button type="submit" hidden />
          </form>
        </Modal>
      )}

      <Confirm
        open={!!confirming}
        title="Remove menu item?"
        message={
          confirming
            ? `“${confirming.label}” will be removed from the public header and footer. This cannot be undone.`
            : ""
        }
        confirmLabel="Remove"
        onCancel={() => setConfirming(null)}
        onConfirm={remove}
      />
    </>
  );
}
