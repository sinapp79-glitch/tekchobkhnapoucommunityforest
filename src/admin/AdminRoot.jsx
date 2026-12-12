import React, { useMemo, useState } from "react";
import {
  Trees,
  X,
  Menu,
  ChevronRight,
  LayoutDashboard,
  Map,
  CalendarCheck,
  Images,
  MessageCircle,
  Settings,
  LogOut,
  Bell,
  ArrowUpRight,
  Compass,
  ListTree,
  Star,
  MessageCircleQuestion,
} from "lucide-react";
import {
  getSession,
  signOut,
  useDb,
} from "../lib/db";
import { ToastProvider } from "./ui";
import Login from "./Login";
import Dashboard from "./Dashboard";
import DestinationsAdmin from "./DestinationsAdmin";
import ExperiencesAdmin from "./ExperiencesAdmin";
import NavigationAdmin from "./NavigationAdmin";
import ReviewsAdmin from "./ReviewsAdmin";
import FaqAdmin from "./FaqAdmin";
import BookingsAdmin from "./BookingsAdmin";
import GalleryAdmin from "./GalleryAdmin";
import MessagesAdmin from "./MessagesAdmin";
import SettingsAdmin from "./SettingsAdmin";

const MENU = [
  ["Dashboard", LayoutDashboard],
  ["Destinations", Map],
  ["Experiences", Compass],
  ["Navigation", ListTree],
  ["Reviews", Star],
  ["FAQ", MessageCircleQuestion],
  ["Bookings", CalendarCheck],
  ["Gallery", Images],
  ["Messages", MessageCircle],
  ["Settings", Settings],
];

export default function AdminRoot({ onExit }) {
  const [session, setSession] = useState(() => getSession());
  const [section, setSection] = useState("Dashboard");
  const [sideOpen, setSideOpen] = useState(false);
  const db = useDb();

  const counts = useMemo(
    () => ({
      Bookings: db.bookings.filter((b) => b.status === "pending").length,
      Messages: db.messages.filter((m) => !m.read).length,
      Gallery: db.gallery.length,
      Destinations: db.destinations.length,
    }),
    [db]
  );

  const open = (name) => {
    setSection(name);
    setSideOpen(false);
  };

  const logout = () => {
    signOut();
    setSession(null);
    setSection("Dashboard");
  };

  if (!session) {
    return <Login onSuccess={setSession} onExit={onExit} />;
  }

  const adminEmail = db.auth?.email || session.email;
  const profile = db.profile || {};
  const adminName = profile.name || "Administrator";
  const avatar = profile.avatar || "";

  return (
    <ToastProvider>
      <div className="admin-layout">
        <aside className={`admin-sidebar ${sideOpen ? "open" : ""}`}>
          <div className="admin-brand">
            <span className="brand-mark">
              <Trees />
            </span>
            <div>
              <b>FOREST ADMIN</b>
              <small>ECOTOURISM PORTAL</small>
            </div>
            <button className="side-close" onClick={() => setSideOpen(false)}>
              <X />
            </button>
          </div>

          <div className="side-label">WORKSPACE</div>
          <nav>
            {MENU.map(([name, Icon]) => (
              <button
                key={name}
                className={section === name ? "current" : ""}
                onClick={() => open(name)}
              >
                <Icon size={18} />
                {name}
                {counts[name] > 0 && name !== "Gallery" ? (
                  <span className="side-badge">{counts[name]}</span>
                ) : (
                  <ChevronRight size={15} />
                )}
              </button>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="admin-profile">
              <div className="avatar">
                {avatar ? <img src={avatar} alt={adminName} /> : "AD"}
              </div>
              <div>
                <b>{adminName}</b>
                <small>{adminEmail}</small>
              </div>
            </div>
            <button className="exit-site" onClick={onExit}>
              <ArrowUpRight size={16} /> View website
            </button>
            <button className="exit-site" onClick={logout}>
              <LogOut size={17} /> Sign out
            </button>
          </div>
        </aside>

        {sideOpen && (
          <div className="admin-scrim" onClick={() => setSideOpen(false)} />
        )}

        <main className="admin-main">
          <header className="admin-topbar">
            <button
              className="mobile-menu admin-mobile-menu"
              onClick={() => setSideOpen(true)}
            >
              <Menu />
            </button>
            <div className="breadcrumbs">
              Workspace <ChevronRight size={14} /> <b>{section}</b>
            </div>
            <div className="admin-top-actions">
              <button
                className="icon-btn notification"
                onClick={() => open("Messages")}
                title="Messages"
              >
                <Bell size={18} />
                {counts.Messages > 0 && <i />}
              </button>
              <div className="avatar" title={adminEmail}>
                {avatar ? <img src={avatar} alt={adminName} /> : "AD"}
              </div>
            </div>
          </header>

          <div className="admin-content">
            {section === "Dashboard" && (
              <Dashboard db={db} onOpen={open} />
            )}
            {section === "Destinations" && <DestinationsAdmin db={db} />}
            {section === "Experiences" && <ExperiencesAdmin db={db} />}
            {section === "Navigation" && <NavigationAdmin db={db} />}
            {section === "Reviews" && <ReviewsAdmin db={db} />}
            {section === "FAQ" && <FaqAdmin db={db} />}
            {section === "Bookings" && <BookingsAdmin db={db} />}
            {section === "Gallery" && <GalleryAdmin db={db} />}
            {section === "Messages" && <MessagesAdmin db={db} />}
            {section === "Settings" && <SettingsAdmin db={db} />}
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}
