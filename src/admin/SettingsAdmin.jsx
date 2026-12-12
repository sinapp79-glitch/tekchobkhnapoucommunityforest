import React, { useRef, useState } from "react";
import {
  Save,
  ShieldCheck,
  Database,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  Camera,
  Trash2,
} from "lucide-react";
import {
  changeCredentials,
  getDb,
  importDb,
  resetDb,
  saveProfile,
  saveSettings,
} from "../lib/db";
import { downloadFile } from "../lib/format";
import { Confirm, Field, PageHeader, useToast } from "./ui";

export default function SettingsAdmin({ db }) {
  const toast = useToast();
  const [site, setSite] = useState({ ...db.settings });
  const [security, setSecurity] = useState({
    email: db.auth?.email || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [secError, setSecError] = useState("");
  const [secBusy, setSecBusy] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const importRef = useRef(null);
  const avatarRef = useRef(null);

  const MAX_AVATAR_BYTES = 1.5 * 1024 * 1024;
  const avatar = db.profile?.avatar || "";

  const uploadAvatar = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarError("Please choose an image file (PNG, JPG, WebP or GIF).");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Image is too large. Choose a file under 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        saveProfile({ avatar: String(reader.result) });
        setAvatarError("");
        toast("Profile photo updated");
      } catch (err) {
        setAvatarError(err.message || "Could not save that image.");
      }
    };
    reader.onerror = () => setAvatarError("Could not read that file.");
    reader.readAsDataURL(file);
    if (avatarRef.current) avatarRef.current.value = "";
  };

  const removeAvatar = () => {
    saveProfile({ avatar: "" });
    setAvatarError("");
    toast("Profile photo removed", "info");
  };

  const bytes = new Blob([JSON.stringify(db)]).size;
  const storageLabel =
    bytes > 1024 * 1024
      ? `${(bytes / 1024 / 1024).toFixed(2)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  const saveSite = (e) => {
    e.preventDefault();
    if (!site.siteName.trim()) {
      toast("Site name cannot be empty", "error");
      return;
    }
    saveSettings({
      siteName: site.siteName.trim(),
      siteTagline: site.siteTagline.trim(),
      contactEmail: site.contactEmail.trim(),
      phone: site.phone.trim(),
      address: site.address.trim(),
      footerText: site.footerText.trim(),
    });
    toast("Website settings saved");
  };

  const saveSecurity = async (e) => {
    e.preventDefault();
    setSecError("");
    if (!security.currentPassword) {
      setSecError("Enter your current password to make changes.");
      return;
    }
    if (security.newPassword && security.newPassword.length < 8) {
      setSecError("New password must be at least 8 characters.");
      return;
    }
    if (security.newPassword !== security.confirmPassword) {
      setSecError("New passwords do not match.");
      return;
    }
    setSecBusy(true);
    try {
      const res = await changeCredentials({
        email: security.email,
        currentPassword: security.currentPassword,
        newPassword: security.newPassword || undefined,
      });
      if (!res.ok) {
        setSecError(res.error);
        return;
      }
      setSecurity((s) => ({
        ...s,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      toast("Administrator credentials updated");
    } catch (err) {
      setSecError(err.message || "Could not update credentials.");
    } finally {
      setSecBusy(false);
    }
  };

  const exportBackup = () => {
    downloadFile(
      `community-forest-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(getDb(), null, 2),
      "application/json"
    );
    toast("Backup downloaded");
  };

  const importBackup = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !Array.isArray(parsed.bookings) || !Array.isArray(parsed.destinations)) {
          throw new Error("This file does not look like a Community Forest backup.");
        }
        importDb(parsed);
        setSite({ ...getDb().settings });
        toast("Backup restored successfully");
      } catch (err) {
        toast(err.message || "Could not import that file", "error");
      }
    };
    reader.readAsText(file);
    if (importRef.current) importRef.current.value = "";
  };

  const reset = () => {
    resetDb();
    setResetOpen(false);
    setSite({ ...getDb().settings });
    toast("Demo data restored", "info");
  };

  return (
    <>
      <PageHeader
        eyebrow="CONFIGURATION"
        title="Settings"
        text="Website details, administrator access and local data backups."
      />

      <div className="settings-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Website details</h3>
              <p>Shown in the footer and contact sections</p>
            </div>
          </div>
          <form className="settings-form" onSubmit={saveSite}>
            <Field label="Site name">
              <input
                className="ui-input"
                value={site.siteName}
                onChange={(e) => setSite({ ...site, siteName: e.target.value })}
              />
            </Field>
            <Field label="Tagline">
              <input
                className="ui-input"
                value={site.siteTagline}
                onChange={(e) => setSite({ ...site, siteTagline: e.target.value })}
              />
            </Field>
            <Field label="Contact email">
              <input
                className="ui-input"
                type="email"
                value={site.contactEmail}
                onChange={(e) => setSite({ ...site, contactEmail: e.target.value })}
              />
            </Field>
            <Field label="Phone">
              <input
                className="ui-input"
                value={site.phone}
                onChange={(e) => setSite({ ...site, phone: e.target.value })}
              />
            </Field>
            <Field label="Address">
              <input
                className="ui-input"
                value={site.address}
                onChange={(e) => setSite({ ...site, address: e.target.value })}
              />
            </Field>
            <Field label="Footer message">
              <textarea
                className="ui-input"
                rows={2}
                value={site.footerText}
                onChange={(e) => setSite({ ...site, footerText: e.target.value })}
              />
            </Field>
            <button className="btn btn-dark btn-small" type="submit">
              <Save size={15} /> Save changes
            </button>
          </form>
        </section>

        <div className="settings-col">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Administrator profile</h3>
                <p>Photo shown in the sidebar and top bar</p>
              </div>
              <Camera size={18} className="panel-icon" />
            </div>
            <div className="profile-photo-row">
              <span className="avatar profile-avatar">
                {avatar ? <img src={avatar} alt="Administrator profile" /> : "AD"}
              </span>
              <div className="profile-photo-copy">
                <b>{db.profile?.name || "Administrator"}</b>
                <small>Stored in this browser. Maximum size 1.5 MB.</small>
                <div className="settings-actions">
                  <label className="btn btn-outline btn-small file-btn">
                    <Upload size={15} /> {avatar ? "Change photo" : "Upload photo"}
                    <input
                      ref={avatarRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => uploadAvatar(e.target.files?.[0])}
                    />
                  </label>
                  {avatar && (
                    <button
                      className="btn btn-outline btn-small danger-outline"
                      onClick={removeAvatar}
                    >
                      <Trash2 size={15} /> Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
            {avatarError && <p className="ui-inline-error">{avatarError}</p>}
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Administrator access</h3>
                <p>Change the login email or password</p>
              </div>
              <ShieldCheck size={18} className="panel-icon" />
            </div>
            <form className="settings-form" onSubmit={saveSecurity}>
              <Field label="Login email">
                <input
                  className="ui-input"
                  type="email"
                  value={security.email}
                  onChange={(e) => setSecurity({ ...security, email: e.target.value })}
                />
              </Field>
              <Field label="Current password" hint="required">
                <input
                  className="ui-input"
                  type="password"
                  autoComplete="current-password"
                  value={security.currentPassword}
                  onChange={(e) =>
                    setSecurity({ ...security, currentPassword: e.target.value })
                  }
                />
              </Field>
              <div className="two-col">
                <Field label="New password" hint="optional">
                  <input
                    className="ui-input"
                    type="password"
                    autoComplete="new-password"
                    value={security.newPassword}
                    onChange={(e) =>
                      setSecurity({ ...security, newPassword: e.target.value })
                    }
                    placeholder="At least 8 characters"
                  />
                </Field>
                <Field label="Confirm new password">
                  <input
                    className="ui-input"
                    type="password"
                    autoComplete="new-password"
                    value={security.confirmPassword}
                    onChange={(e) =>
                      setSecurity({ ...security, confirmPassword: e.target.value })
                    }
                  />
                </Field>
              </div>
              {secError && <p className="ui-inline-error">{secError}</p>}
              <button className="btn btn-dark btn-small" type="submit" disabled={secBusy}>
                <ShieldCheck size={15} /> {secBusy ? "Updating…" : "Update credentials"}
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Data &amp; backups</h3>
                <p>Everything is stored in this browser</p>
              </div>
              <Database size={18} className="panel-icon" />
            </div>
            <p className="storage-line">
              Storage used: <b>{storageLabel}</b> ·{" "}
              {db.bookings.length} bookings · {db.destinations.length} destinations ·{" "}
              {db.gallery.length} photos
            </p>
            <div className="settings-actions">
              <button className="btn btn-outline btn-small" onClick={exportBackup}>
                <Download size={15} /> Export backup
              </button>
              <label className="btn btn-outline btn-small file-btn">
                <Upload size={15} /> Import backup
                <input
                  ref={importRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => importBackup(e.target.files?.[0])}
                />
              </label>
            </div>
            <div className="settings-danger">
              <div>
                <b>Reset demo data</b>
                <small>
                  Restores the original sample content and deletes all changes made
                  on this device.
                </small>
              </div>
              <button className="btn btn-outline btn-small danger-outline" onClick={() => setResetOpen(true)}>
                <RotateCcw size={15} /> Reset
              </button>
            </div>
          </section>

          <section className="panel note-panel">
            <CheckCircle2 size={18} />
            <div>
              <b>About this build</b>
              <p>
                Frontend prototype with a real browser database (localStorage) and a
                hashed administrator password. Data is per browser and device — use
                the backup tools to move it.
              </p>
            </div>
          </section>
        </div>
      </div>

      <Confirm
        open={resetOpen}
        title="Reset all data?"
        message="This restores the original demo content and permanently deletes all bookings, destinations, photos, messages and settings changes on this device."
        confirmLabel="Reset everything"
        onCancel={() => setResetOpen(false)}
        onConfirm={reset}
      />
    </>
  );
}
