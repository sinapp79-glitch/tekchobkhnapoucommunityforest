import React, { useState } from "react";
import { Plus, Pencil, Trash2, Star, Quote } from "lucide-react";
import { addReview, deleteReview, updateReview } from "../lib/db";
import { fmtDate } from "../lib/format";
import {
  Confirm,
  EmptyState,
  Field,
  Modal,
  PageHeader,
  useToast,
} from "./ui";

const blank = {
  name: "",
  country: "",
  rating: 5,
  text: "",
  active: true,
};

function Stars({ rating }) {
  return (
    <span className="admin-stars" title={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={12} className={n <= rating ? "filled" : ""} />
      ))}
    </span>
  );
}

export default function ReviewsAdmin({ db }) {
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [errors, setErrors] = useState({});

  const list = db.reviews;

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
    if (!editing.name.trim()) nextErrors.name = "Reviewer name is required.";
    if (!editing.text.trim()) nextErrors.text = "Review text is required.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const payload = {
      name: editing.name.trim(),
      country: editing.country.trim(),
      rating: Number(editing.rating) || 5,
      text: editing.text.trim(),
      active: editing.active,
    };

    if (editing.id) {
      updateReview(editing.id, payload);
      toast(`Review by “${payload.name}” updated`);
    } else {
      addReview(payload);
      toast(`Review by “${payload.name}” added`);
    }
    setEditing(null);
  };

  const remove = () => {
    const target = confirming;
    deleteReview(target.id);
    setConfirming(null);
    toast(`Review by “${target.name}” deleted`);
  };

  return (
    <>
      <PageHeader
        eyebrow="SITE CONTENT"
        title="Reviews"
        text="Collect visitor testimonials and publish the best ones in the “Reviews” section of the website."
      >
        <button className="btn btn-dark btn-small" onClick={openCreate}>
          <Plus size={15} /> Add review
        </button>
      </PageHeader>

      <div className="admin-toolbar">
        <div className="nav-manager-note">
          <Quote size={16} />
          <span>
            Newest reviews appear first. Unpublish a review to keep it saved without showing it publicly.
          </span>
        </div>
        <span className="toolbar-meta">
          {list.filter((r) => r.active !== false).length} of {list.length} published
        </span>
      </div>

      <section className="panel">
        {list.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Reviewer</th>
                  <th>Rating</th>
                  <th>Review</th>
                  <th>Added</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div className="nav-cell">
                        <b>{item.name}</b>
                        <small>{item.country || "—"}</small>
                      </div>
                    </td>
                    <td>
                      <Stars rating={Number(item.rating) || 5} />
                    </td>
                    <td>
                      <p className="review-cell-text">{item.text}</p>
                    </td>
                    <td>{fmtDate(item.createdAt)}</td>
                    <td>
                      <button
                        className={`switch ${item.active !== false ? "on" : ""}`}
                        onClick={() =>
                          updateReview(item.id, { active: item.active === false })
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
            icon={Star}
            title="No reviews yet"
            text="Add your first visitor review to show it on the website."
            action={
              <button className="btn btn-dark btn-small" onClick={openCreate}>
                <Plus size={15} /> Add review
              </button>
            }
          />
        )}
      </section>

      {editing && (
        <Modal
          title={editing.id ? "Edit review" : "New review"}
          subtitle="Only published reviews appear in the public Reviews section."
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
                {editing.id ? "Save changes" : "Create review"}
              </button>
            </>
          }
        >
          <form className="form-grid two" onSubmit={save}>
            <Field label="Reviewer name" error={errors.name}>
              <input
                className="ui-input"
                value={editing.name}
                onChange={set("name")}
                placeholder="Sarah Johnson"
              />
            </Field>
            <Field label="Country" hint="optional">
              <input
                className="ui-input"
                value={editing.country}
                onChange={set("country")}
                placeholder="United Kingdom"
              />
            </Field>
            <Field label="Rating">
              <select className="ui-input" value={editing.rating} onChange={set("rating")}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} star{n === 1 ? "" : "s"}
                  </option>
                ))}
              </select>
            </Field>
            <div className="icon-preview-field">
              <span className="ui-label">Preview</span>
              <Stars rating={Number(editing.rating) || 5} />
            </div>
            <Field label="Review text" error={errors.text} full>
              <textarea
                className="ui-input"
                rows={4}
                value={editing.text}
                onChange={set("text")}
                placeholder="What did the visitor enjoy?"
              />
            </Field>
            <label className="checkbox-row full">
              <input type="checkbox" checked={editing.active} onChange={set("active")} />
              <span>
                <b>Published</b>
                <small>Show this review on the public website.</small>
              </span>
            </label>
            <button type="submit" hidden />
          </form>
        </Modal>
      )}

      <Confirm
        open={!!confirming}
        title="Delete review?"
        message={
          confirming
            ? `The review by “${confirming.name}” will be removed permanently.`
            : ""
        }
        onCancel={() => setConfirming(null)}
        onConfirm={remove}
      />
    </>
  );
}
