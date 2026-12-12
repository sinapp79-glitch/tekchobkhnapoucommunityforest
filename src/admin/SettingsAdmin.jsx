import React, { useEffect, useRef, useState } from "react";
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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s.-]+$/;
const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

const digits = (value) => (value.match(/\d/g) || []).length;

function validateDisplayName(value) {
  const name = (value || "").trim();
  if (!name) return "Display name is required.";
  if (name.length < 2) return "Use at least 2 characters.";
  if (name.length > 60) return "Keep it under 60 characters.";
  return "";
}

function validateSiteFields(site) {
  const errors = {};
  const siteName = (site.siteName || "").trim();
  const tagline = (site.siteTagline || "").trim();
  const email = (site.contactEmail || "").trim();
  const phone = (site.phone || "").trim();
  const address = (site.address || "").trim();
  const footer = (site.footerText || "").trim();

  if (!siteName) errors.siteName = "Site name is required.";
  else if (siteName.length < 2) errors.siteName = "Use at least 2 characters.";
  else if (siteName.length > 80) errors.siteName = "Keep it under 80 characters.";

  if (tagline.length > 120) errors.siteTagline = "Keep the tagline under 120 characters.";

  if (!email) errors.contactEmail = "Contact email is required.";
  else if (email.length > 254) errors.contactEmail = "That email address is too long.";
  else if (!EMAIL_RE.test(email)) errors.contactEmail = "Enter a valid email address.";

  if (phone) {
    if (!PHONE_RE.test(phone)) {
      errors.phone = "Use digits, spaces, +, -, ( ) or dots only.";
    } else if (digits(phone) < 6 || digits(phone) > 15) {
      errors.phone = "Enter a phone number with 6 to 15 digits.";
    }
  }

  if (address.length > 160) errors.address = "Keep the address under 160 characters.";
  if (footer.length > 200) errors.footerText = "Keep the footer message under 200 characters.";

  return errors;
}

function validateSecurityFields(security) {
  const errors = {};
  const email = (security.email || "").trim();

  if (!email) errors.email = "Login email is required.";
  else if (email.length > 254) errors.email = "That email address is too long.";
  else if (!EMAIL_RE.test(email)) errors.email = "Enter a valid email address.";

  if (!security.currentPassword) {
    errors.currentPassword = "Enter your current password.";
  }

  if (security.newPassword) {
    if (security.newPassword.length < 8) {
      errors.newPassword = "Use at least 8 characters.";
    } else if (security.newPassword.length > 72) {
      errors.newPassword = "Keep the new password under 72 characters.";
    } else if (!/[A-Za-z]/.test(security.newPassword) || !/\d/.test(security.newPassword)) {
      errors.newPassword = "Include at least one letter and one number.";
    } else if (security.newPassword === security.currentPassword) {
      errors.newPassword = "Choose a password different from the current one.";
    }
  }

  if (!security.newPassword && security.confirmPassword) {
    errors.confirmPassword = "Enter a new password first.";
  } else if (security.confirmPassword !== security.newPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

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
  const [secErrors, setSecErrors] = useState({});
  const [secBusy, setSecBusy] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [profileName, setProfileName] = useState(db.profile?.name || "Administrator");
  const [profileError, setProfileError] = useState("");
  const [siteErrors, setSiteErrors] = useState({});
  const importRef = useRef(null);
  const avatarRef = useRef(null);

  const MAX_AVATAR_BYTES = 1.5 * 1024 * 1024;
  const avatar = db.profile?.avatar || "";

  useEffect(() => {
    setProfileName(db.profile?.name || "Administrator");
  }, [db.profile?.name]);

  const uploadAvatar = (file) => {
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) {
      setAvatarError("Please choose a PNG, JPG, WebP or GIF image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setAvatarError("Image is too large. Choose a file under 1.5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (!/^data:image\/(png|jpeg|webp|gif);base64,/.test(dataUrl)) {
        setAvatarError("That file is not a supported image.");
        return;
      }
      try {
        saveProfile({ avatar: dataUrl });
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

  const changeProfileName = (value) => {
    setProfileName(value);
    if (profileError) setProfileError("");
  };

  const saveProfileInfo = (e) => {
    e.preventDefault();
    const name = profileName.trim();
    const error = validateDisplayName(name);
    if (error) {
      setProfileError(error);
      toast("Please fix the highlighted profile field", "error");
      return;
    }
    saveProfile({ name });
    setProfileName(name);
    setProfileError("");
    toast("Profile updated");
  };

  const changeSite = (key, value) => {
    setSite((prev) => ({ ...prev, [key]: value }));
    setSiteErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const changeSecurity = (key, value) => {
    setSecurity((prev) => ({ ...prev, [key]: value }));
    setSecErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (secError) setSecError("");
  };

  const bytes = new Blob([JSON.stringify(db)]).size;
  const storageLabel =
    bytes > 1024 * 1024
      ? `${(bytes / 1024 / 1024).toFixed(2)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  const saveSite = (e) => {
    e.preventDefault();
    const next = {
      siteName: (site.siteName || "").trim(),
      siteTagline: (site.siteTagline || "").trim(),
      contactEmail: (site.contactEmail || "").trim(),
      phone: (site.phone || "").trim(),
      address: (site.address || "").trim(),
      footerText: (site.footerText || "").trim(),
    };
    const errors = validateSiteFields(next);
    setSiteErrors(errors);
    if (Object.keys(errors).length) {
      toast("Please fix the highlighted website fields", "error");
      return;
    }
    saveSettings(next);
    setSite(next);
    toast("Website settings saved");
  };

  const saveSecurity = async (e) => {
    e.preventDefault();
    setSecError("");
    const errors = validateSecurityFields(security);
    setSecErrors(errors);
    if (Object.keys(errors).length) {
      toast("Please fix the highlighted access fields", "error");
      return;
    }
    setSecBusy(true);
    try {
      const res = await changeCredentials({
        email: security.email.trim().toLowerCase(),
        currentPassword: security.currentPassword,
        newPassword: security.newPassword || undefined,
      });
      if (!res.ok) {
        setSecError(res.error);
        return;
      }
      setSecurity((s) => ({
        ...s,
        email: security.email.trim().toLowerCase(),
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
      setSecErrors({});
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
        setProfileName(getDb().profile?.name || "Administrator");
        setSecurity((s) => ({
          ...s,
          email: getDb().auth?.email || "",
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        }));
        setSiteErrors({});
        setProfileError("");
        setSecErrors({});
        setSecError("");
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
    setProfileName(getDb().profile?.name || "Administrator");
    setSecurity((s) => ({
      ...s,
      email: getDb().auth?.email || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    }));
    setSiteErrors({});
    setProfileError("");
    setSecErrors({});
    setSecError("");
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
          <form className="settings-form" onSubmit={saveSite} noValidate>
            <Field label="Site name" hint="required" error={siteErrors.siteName}>
              <input
                className="ui-input"
                maxLength={80}
                value={site.siteName}
                onChange={(e) => changeSite("siteName", e.target.value)}
              />
            </Field>
            <Field label="Tagline" error={siteErrors.siteTagline}>
              <input
                className="ui-input"
                maxLength={120}
                value={site.siteTagline}
                onChange={(e) => changeSite("siteTagline", e.target.value)}
              />
            </Field>
            <Field label="Contact email" hint="required" error={siteErrors.contactEmail}>
              <input
                className="ui-input"
                type="email"
                maxLength={254}
                value={site.contactEmail}
                onChange={(e) => changeSite("contactEmail", e.target.value)}
              />
            </Field>
            <Field label="Phone" error={siteErrors.phone}>
              <input
                className="ui-input"
                type="tel"
                inputMode="tel"
                maxLength={30}
                placeholder="+855 ..."
                value={site.phone}
                onChange={(e) => changeSite("phone", e.target.value)}
              />
            </Field>
            <Field label="Address" error={siteErrors.address}>
              <input
                className="ui-input"
                maxLength={160}
                value={site.address}
                onChange={(e) => changeSite("address", e.target.value)}
              />
            </Field>
            <Field label="Footer message" error={siteErrors.footerText}>
              <textarea
                className="ui-input"
                rows={2}
                maxLength={200}
                value={site.footerText}
                onChange={(e) => changeSite("footerText", e.target.value)}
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
                <p>Name and photo shown in the sidebar and top bar</p>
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
            <form className="settings-form profile-form" onSubmit={saveProfileInfo} noValidate>
              <Field
                label="Display name"
                hint="required"
                error={profileError}
              >
                <input
                  className="ui-input"
                  maxLength={60}
                  value={profileName}
                  onChange={(e) => changeProfileName(e.target.value)}
                />
              </Field>
              <button className="btn btn-dark btn-small" type="submit">
                <Save size={15} /> Save profile
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h3>Administrator access</h3>
                <p>Change the login email or password</p>
              </div>
              <ShieldCheck size={18} className="panel-icon" />
            </div>
            <form className="settings-form" onSubmit={saveSecurity} noValidate>
              <Field label="Login email" hint="required" error={secErrors.email}>
                <input
                  className="ui-input"
                  type="email"
                  maxLength={254}
                  value={security.email}
                  onChange={(e) => changeSecurity("email", e.target.value)}
                />
              </Field>
              <Field
                label="Current password"
                hint="required"
                error={secErrors.currentPassword}
              >
                <input
                  className="ui-input"
                  type="password"
                  autoComplete="current-password"
                  maxLength={72}
                  value={security.currentPassword}
                  onChange={(e) => changeSecurity("currentPassword", e.target.value)}
                />
              </Field>
              <div className="two-col">
                <Field label="New password" hint="optional" error={secErrors.newPassword}>
                  <input
                    className="ui-input"
                    type="password"
                    autoComplete="new-password"
                    maxLength={72}
                    value={security.newPassword}
                    onChange={(e) => changeSecurity("newPassword", e.target.value)}
                    placeholder="8+ chars, letter and number"
                  />
                </Field>
                <Field label="Confirm new password" error={secErrors.confirmPassword}>
                  <input
                    className="ui-input"
                    type="password"
                    autoComplete="new-password"
                    maxLength={72}
                    value={security.confirmPassword}
                    onChange={(e) => changeSecurity("confirmPassword", e.target.value)}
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
