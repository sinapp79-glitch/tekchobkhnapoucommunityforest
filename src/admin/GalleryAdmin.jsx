import React, { useRef, useState } from "react";
import { Plus, Upload, Link2, Trash2, Check, Images, Pencil } from "lucide-react";
import {
  addGalleryItem,
  deleteGalleryItem,
  updateGalleryItem,
} from "../lib/db";
import { fmtDate } from "../lib/format";
import { Confirm, EmptyState, Field, Modal, PageHeader, useToast } from "./ui";

const MAX_BYTES = 1.5 * 1024 * 1024;

export default function GalleryAdmin({ db }) {
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [mode, setMode] = useState("url");
  const [img, setImg] = useState("");
  const [caption, setCaption] = useState("");
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(null);
  const [editingCaption, setEditingCaption] = useState(null);
  const [captionDraft, setCaptionDraft] = useState("");
  const fileRef = useRef(null);

  const reset = () => {
    setAdding(false);
    setMode("url");
    setImg("");
    setCaption("");
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const onFile = (file) => {
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Images must be smaller than 1.5 MB to fit in browser storage.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImg(String(reader.result || ""));
      setCaption((prev) => prev || file.name.replace(/\.[^.]+$/, ""));
    };
    reader.onerror = () => setError("Could not read that file.");
    reader.readAsDataURL(file);
  };

  const save = () => {
    setError("");
    if (!img) {
      setError("Choose an image file or paste an image URL.");
      return;
    }
    if (mode === "url" && !/^https?:\/\//i.test(img)) {
      setError("Image URL should start with http:// or https://");
      return;
    }
    try {
      addGalleryItem({ img, caption });
      toast("Photo added to the gallery");
      reset();
    } catch (err) {
      setError(err.message);
    }
  };

  const remove = () => {
    deleteGalleryItem(confirming.id);
    setConfirming(null);
    toast("Photo removed from the gallery", "info");
  };

  const saveCaption = (item) => {
    updateGalleryItem(item.id, { caption: captionDraft.trim() || "Untitled" });
    setEditingCaption(null);
    toast("Caption updated");
  };

  return (
    <>
      <PageHeader
        eyebrow="MEDIA"
        title="Gallery"
        text="Photos shown in the public gallery. Upload from your device or link to a hosted image."
      >
        <button className="btn btn-dark btn-small" onClick={() => setAdding(true)}>
          <Plus size={15} /> Add photos
        </button>
      </PageHeader>

      {db.gallery.length ? (
        <div className="gallery-admin-grid">
          {db.gallery.map((g) => (
            <figure className="gallery-admin-item" key={g.id}>
              <div className="gallery-admin-photo">
                <img src={g.img} alt={g.caption} loading="lazy" />
                <div className="gallery-admin-actions">
                  <button
                    className="icon-action"
                    title="Rename"
                    onClick={() => {
                      setEditingCaption(g.id);
                      setCaptionDraft(g.caption);
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    className="icon-action danger"
                    title="Delete"
                    onClick={() => setConfirming(g)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <figcaption>
                {editingCaption === g.id ? (
                  <div className="caption-edit">
                    <input
                      className="ui-input"
                      value={captionDraft}
                      autoFocus
                      onChange={(e) => setCaptionDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") saveCaption(g);
                        if (e.key === "Escape") setEditingCaption(null);
                      }}
                    />
                    <button className="icon-action" onClick={() => saveCaption(g)}>
                      <Check size={15} />
                    </button>
                  </div>
                ) : (
                  <b>{g.caption}</b>
                )}
                <small>{fmtDate(g.createdAt)}</small>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <section className="panel">
          <EmptyState
            icon={Images}
            title="The gallery is empty"
            text="Upload photos of the forest and the communities that care for it."
            action={
              <button className="btn btn-dark btn-small" onClick={() => setAdding(true)}>
                <Plus size={15} /> Add photos
              </button>
            }
          />
        </section>
      )}

      {adding && (
        <Modal
          title="Add a gallery photo"
          subtitle="Uploaded images are stored in this browser (max 1.5 MB)."
          onClose={reset}
          footer={
            <>
              <button className="btn btn-outline btn-small" onClick={reset}>
                Cancel
              </button>
              <button className="btn btn-dark btn-small" onClick={save}>
                Add to gallery
              </button>
            </>
          }
        >
          <div className="segmented">
            <button
              className={mode === "url" ? "active" : ""}
              onClick={() => {
                setMode("url");
                setImg("");
                setError("");
              }}
            >
              <Link2 size={15} /> Image URL
            </button>
            <button
              className={mode === "file" ? "active" : ""}
              onClick={() => {
                setMode("file");
                setImg("");
                setError("");
              }}
            >
              <Upload size={15} /> Upload file
            </button>
          </div>

          {mode === "url" ? (
            <Field key="url-field" label="Image URL" hint="https://…">
              <input
                className="ui-input"
                value={img.startsWith("data:") ? "" : img}
                onChange={(e) => {
                  setImg(e.target.value);
                  setError("");
                }}
                placeholder="https://images.unsplash.com/photo-…"
              />
            </Field>
          ) : (
            <Field key="file-field" label="Choose an image" hint="JPG, PNG or WebP · max 1.5 MB">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="ui-file"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </Field>
          )}

          <Field label="Caption" hint="optional">
            <input
              className="ui-input"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Morning light through the canopy"
            />
          </Field>

          {error && <p className="ui-inline-error">{error}</p>}

          {img && (
            <div className="image-preview gallery">
              <img src={img} alt="Preview" />
            </div>
          )}
        </Modal>
      )}

      <Confirm
        open={!!confirming}
        title="Remove photo?"
        message={
          confirming
            ? `“${confirming.caption}” will be removed from the public gallery.`
            : ""
        }
        confirmLabel="Remove"
        onCancel={() => setConfirming(null)}
        onConfirm={remove}
      />
    </>
  );
}
