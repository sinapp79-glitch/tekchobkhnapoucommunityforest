import React, { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Compass,
} from "lucide-react";
import {
  addExperience,
  deleteExperience,
  moveExperience,
  updateExperience,
} from "../lib/db";
import { ICON_CHOICES, experienceIcon } from "../lib/icons";
import {
  Confirm,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  useToast,
} from "./ui";

const blank = {
  icon: "Leaf",
  title: "",
  kh: "",
  text: "",
  active: true,
};

export default function ExperiencesAdmin({ db }) {
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [errors, setErrors] = useState({});

  const list = db.experiences;

  const openCreate = () => {
    setErrors({});
    setEditing({ ...blank });
  };

  const openEdit = (item) => {
    setErrors({});
    setEditing({ ...item });
  };

  const set = (key) => (e) =>
    setEditing((prev) => ({
      ...prev,
      [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  const save = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!editing.title.trim()) nextErrors.title = "Title is required.";
    if (!editing.text.trim()) nextErrors.text = "Short text is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      icon: editing.icon,
      title: editing.title.trim(),
      kh: editing.kh.trim(),
      text: editing.text.trim(),
      active: editing.active,
    };

    if (editing.id) {
      updateExperience(editing.id, payload);
      toast(`“${payload.title}” updated`);
    } else {
      addExperience(payload);
      toast(`“${payload.title}” added`);
    }
    setEditing(null);
  };

  const remove = () => {
    const target = confirming;
    deleteExperience(target.id);
    setConfirming(null);
    toast(`“${target.title}” deleted`);
  };

  const PreviewIcon = editing ? experienceIcon(editing.icon) : experienceIcon("Leaf");

  return (
    <>
      <PageHeader
        eyebrow="SITE CONTENT"
        title="Experiences"
        text="Create the experience cards shown on the public website. Choose an icon, write English and Khmer titles, and publish when ready."
      >
        <button className="btn btn-dark btn-small" onClick={openCreate}>
          <Plus size={15} /> Add experience
        </button>
      </PageHeader>

      <div className="admin-toolbar">
        <div className="nav-manager-note">
          <Compass size={16} />
          <span>
            Those cards appear in the “Experiences” section. Use the arrows to change their order.
          </span>
        </div>
        <span className="toolbar-meta">
          {list.filter((e) => e.active !== false).length} of {list.length} published
        </span>
      </div>

      <section className="panel">
        {list.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Experience</th>
                  <th>Icon</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((item, index) => {
                  const Icon = experienceIcon(item.icon);
                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="row-actions">
                          <button
                            className="icon-action"
                            onClick={() => moveExperience(item.id, -1)}
                            disabled={index === 0}
                            title="Move up"
                          >
                            <ArrowUp size={15} />
                          </button>
                          <button
                            className="icon-action"
                            onClick={() => moveExperience(item.id, 1)}
                            disabled={index === list.length - 1}
                            title="Move down"
                          >
                            <ArrowDown size={15} />
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="nav-cell">
                          <b>{item.title}</b>
                          <small>{item.kh || "—"}</small>
                          <em>{item.text}</em>
                        </div>
                      </td>
                      <td>
                        <span className="inline-icon">
                          <Icon size={15} /> {item.icon}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`switch ${item.active !== false ? "on" : ""}`}
                          onClick={() =>
                            updateExperience(item.id, {
                              active: item.active === false,
                            })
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
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={Compass}
            title="No experiences yet"
            text="Add your first experience to show it on the website."
            action={
              <button className="btn btn-dark btn-small" onClick={openCreate}>
                <Plus size={15} /> Add experience
              </button>
            }
          />
        )}
      </section>

      {editing && (
        <Modal
          title={editing.id ? "Edit experience" : "New experience"}
          subtitle="Changes appear on the public website immediately."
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
                {editing.id ? "Save changes" : "Create experience"}
              </button>
            </>
          }
        >
          <form className="form-grid two" onSubmit={save}>
            <Field label="Title (English)" error={errors.title}>
              <input
                className="ui-input"
                value={editing.title}
                onChange={set("title")}
                placeholder="Guided forest walks"
              />
            </Field>
            <Field label="Title (Khmer)" hint="optional">
              <input
                className="ui-input"
                value={editing.kh}
                onChange={set("kh")}
                placeholder="ដើរទស្សនាព្រៃជាមួយមគ្គុទ្ទេសក៍"
              />
            </Field>
            <Field label="Icon">
              <select className="ui-input" value={editing.icon} onChange={set("icon")}>
                {ICON_CHOICES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="icon-preview-field">
              <span className="ui-label">Preview</span>
              <span className="experience-icon icon-preview">
                <PreviewIcon size={24} />
              </span>
            </div>
            <Field label="Short text" error={errors.text} full>
              <textarea
                className="ui-input"
                rows={3}
                value={editing.text}
                onChange={set("text")}
                placeholder="A short sentence shown on the experience card."
              />
            </Field>
            <label className="checkbox-row full">
              <input type="checkbox" checked={editing.active} onChange={set("active")} />
              <span>
                <b>Published</b>
                <small>Show this experience on the public website.</small>
              </span>
            </label>
            <button type="submit" hidden />
          </form>
        </Modal>
      )}

      <Confirm
        open={!!confirming}
        title="Delete experience?"
        message={
          confirming
            ? `“${confirming.title}” will be removed from the website. This cannot be undone.`
            : ""
        }
        onCancel={() => setConfirming(null)}
        onConfirm={remove}
      />
    </>
  );
}
