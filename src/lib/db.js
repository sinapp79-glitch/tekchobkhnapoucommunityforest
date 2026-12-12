import { useSyncExternalStore } from "react";

const DB_KEY = "cfet-db-v1";
const SESSION_KEY = "cfet-session-v1";
const VERSION = 3;

export const DEFAULT_ADMIN = {
  email: "admin@communityforest.org",
  password: "Forest@2026",
};

export const image = (id, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

export const uid = (prefix = "id") =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const nowISO = () => new Date().toISOString();

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(9, 0, 0, 0);
  return d.toISOString();
};

const monthsAgo = (months, day = 8) => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(day);
  d.setHours(10, 30, 0, 0);
  return d.toISOString();
};

const seedDestinations = [
  {
    id: "dst_preylang",
    name: "Prey Lang Community Forest",
    kh: "ព្រៃសហគមន៍ព្រៃឡង់",
    location: "Northern Cambodia",
    type: "Forest & Wildlife",
    img: image("photo-1448375240586-882707db888b"),
    desc: "Explore one of Cambodia's important forest landscapes with local guides.",
    active: true,
    createdAt: monthsAgo(11, 3),
  },
  {
    id: "dst_cardamom",
    name: "Cardamom Mountains",
    kh: "ជួរភ្នំក្រវាញ",
    location: "Southwest Cambodia",
    type: "Mountain & Nature",
    img: image("photo-1511497584788-876760111969"),
    desc: "Discover rich biodiversity, forest trails and beautiful mountain scenery.",
    active: true,
    createdAt: monthsAgo(10, 14),
  },
  {
    id: "dst_tonlesap",
    name: "Tonle Sap Community",
    kh: "សហគមន៍បឹងទន្លេសាប",
    location: "Siem Reap, Cambodia",
    type: "Community & Culture",
    img: image("photo-1500530855697-b586d89ba3ee"),
    desc: "Connect with local livelihoods and the unique rhythm of the lake.",
    active: true,
    createdAt: monthsAgo(8, 22),
  },
  {
    id: "dst_kulen",
    name: "Kulen Forest Trails",
    kh: "ផ្លូវដើរព្រៃគូលែន",
    location: "Siem Reap, Cambodia",
    type: "Forest & Adventure",
    img: image("photo-1441974231531-c6227db76b6e"),
    desc: "Walk beneath a green canopy and experience the peaceful forest.",
    active: true,
    createdAt: monthsAgo(6, 5),
  },
  {
    id: "dst_areng",
    name: "Areng Valley",
    kh: "ជ្រលងអារ៉េង",
    location: "Koh Kong, Cambodia",
    type: "Forest & Community",
    img: image("photo-1472396961693-142e6e269027"),
    desc: "A remote valley of rivers and rainforest cared for by indigenous communities.",
    active: true,
    createdAt: monthsAgo(4, 18),
  },
  {
    id: "dst_veunsai",
    name: "Veun Sai Community Forest",
    kh: "ព្រៃសហគមន៍វើនសៃ",
    location: "Ratanakiri, Cambodia",
    type: "Forest & Wildlife",
    img: image("photo-1470770841072-f978cf4d019e"),
    desc: "Gibbon-filled forest and riverside villages in Cambodia's far northeast.",
    active: false,
    createdAt: monthsAgo(2, 9),
  },
];

const seedGallery = [
  ["photo-1448375240586-882707db888b", "Forest canopy"],
  ["photo-1472396961693-142e6e269027", "Wildlife"],
  ["photo-1441974231531-c6227db76b6e", "Forest trail"],
  ["photo-1511497584788-876760111969", "Green landscape"],
  ["photo-1500530855697-b586d89ba3ee", "Nature escape"],
  ["photo-1470770841072-f978cf4d019e", "Mountain lake"],
].map(([id, caption], i) => ({
  id: `gal_seed${i + 1}`,
  img: image(id, 900),
  caption,
  createdAt: monthsAgo(9 - i, 11),
}));

const seedExperiences = [
  {
    id: "exp_walks",
    icon: "Footprints",
    title: "Guided forest walks",
    kh: "ដើរទស្សនាព្រៃជាមួយមគ្គុទ្ទេសក៍",
    text: "Follow quiet trails and learn about native plants and forest life.",
    active: true,
    createdAt: monthsAgo(11, 4),
  },
  {
    id: "exp_birds",
    icon: "Binoculars",
    title: "Bird & wildlife watching",
    kh: "មើលសត្វស្លាប និងសត្វព្រៃ",
    text: "Observe wildlife respectfully with knowledgeable local guides.",
    active: true,
    createdAt: monthsAgo(10, 12),
  },
  {
    id: "exp_community",
    icon: "Users",
    title: "Community encounters",
    kh: "ជួបជាមួយសហគមន៍",
    text: "Share stories, traditions and everyday life with local hosts.",
    active: true,
    createdAt: monthsAgo(8, 19),
  },
  {
    id: "exp_camping",
    icon: "TentTree",
    title: "Nature camping",
    kh: "បោះតង់ក្នុងធម្មជាតិ",
    text: "Slow down and enjoy a mindful night close to nature.",
    active: true,
    createdAt: monthsAgo(6, 7),
  },
];

const seedNavigation = [
  { id: "nav_home", label: "Home", kh: "ទំព័រដើម", kind: "section", target: "home", active: true },
  { id: "nav_about", label: "About us", kh: "អំពីយើង", kind: "section", target: "about", active: true },
  { id: "nav_destinations", label: "Destinations", kh: "គោលដៅ", kind: "section", target: "destinations", active: true },
  { id: "nav_experiences", label: "Experiences", kh: "បទពិសោធន៍", kind: "section", target: "experiences", active: true },
  { id: "nav_gallery", label: "Gallery", kh: "វិចិត្រសាល", kind: "section", target: "gallery", active: true },
  { id: "nav_reviews", label: "Reviews", kh: "មតិយោបល់", kind: "section", target: "reviews", active: true },
  { id: "nav_faq", label: "FAQ", kh: "សំណួរញឹកញាប់", kind: "section", target: "faq", active: true },
  { id: "nav_contact", label: "Contact", kh: "ទំនាក់ទំនង", kind: "section", target: "contact", active: true },
];

const seedReviews = [
  {
    id: "rev_seed1",
    name: "Sarah Johnson",
    country: "United Kingdom",
    rating: 5,
    text: "The forest walk was the highlight of our trip. Our guide knew every bird call, and the community lunch felt genuinely welcoming.",
    active: true,
    createdAt: monthsAgo(5, 14),
  },
  {
    id: "rev_seed2",
    name: "Dara Kim",
    country: "Cambodia",
    rating: 5,
    text: "A peaceful escape from the city. It was inspiring to see how the community protects the forest while sharing it with visitors.",
    active: true,
    createdAt: monthsAgo(3, 8),
  },
  {
    id: "rev_seed3",
    name: "Elena Rossi",
    country: "Italy",
    rating: 4,
    text: "Beautiful trails and very thoughtful guides. Bring good shoes and take your time — the forest rewards a slow visit.",
    active: true,
    createdAt: monthsAgo(1, 22),
  },
];

const seedFaqs = [
  {
    id: "faq_seed1",
    question: "When is the best time to visit?",
    questionKh: "តើពេលណាជាពេលវេលាល្អបំផុតសម្រាប់ការទស្សនា?",
    answer:
      "Community forests are open all year, but the dry season from November to April is best for forest walks and wildlife watching.",
    answerKh:
      "ព្រៃឈើសហគមន៍បើកទស្សនាពេញមួយឆ្នាំ ប៉ុន្តែរដូវប្រាំងពីខែវិច្ឆិកាដល់ខែមេសា គឺល្អបំផុតសម្រាប់ការដើរព្រៃ និងការមើលសត្វព្រៃ។",
    active: true,
    createdAt: monthsAgo(9, 3),
  },
  {
    id: "faq_seed2",
    question: "How far in advance should I book?",
    questionKh: "តើខ្ញុំគួរកក់មុនប៉ុន្មានថ្ងៃ?",
    answer:
      "Please book at least three days ahead so the local guides can prepare your route, meals and transport.",
    answerKh:
      "សូមកក់យ៉ាងហោចណាស់ ៣ ថ្ងៃមុនដំណើរ ដើម្បីឱ្យមគ្គុទ្ទេសក៍មូលដ្ឋានរៀបចំផ្លូវ អាហារ និងការធ្វើដំណើរបាន។",
    active: true,
    createdAt: monthsAgo(8, 16),
  },
  {
    id: "faq_seed3",
    question: "Where does the money go?",
    questionKh: "តើប្រាក់ចំណូលទៅណា?",
    answer:
      "Most of every booking supports local families, guide training and community-led forest conservation.",
    answerKh:
      "ប្រាក់ចំណូលភាគច្រើនពីការកក់ គាំទ្រគ្រួសារក្នុងសហគមន៍ ការបណ្តុះបណ្តាលមគ្គុទ្ទេសក៍ និងការអភិរក្សព្រៃឈើដោយសហគមន៍។",
    active: true,
    createdAt: monthsAgo(6, 21),
  },
  {
    id: "faq_seed4",
    question: "Can children join the tours?",
    questionKh: "តើកុមារអាចចូលរួមដំណើរបានទេ?",
    answer:
      "Yes. Families are welcome, and we can choose a shorter, easier trail that suits children.",
    answerKh:
      "បាទ/ចាស គ្រួសារដែលមានកុមារអាចចូលរួមបាន ហើយយើងអាចជ្រើសផ្លូវខ្លី និងងាយស្រួលសម្រាប់កុមារ។",
    active: true,
    createdAt: monthsAgo(4, 10),
  },
];

const seedBookings = [
  ["Sokha Chan", "sokha.chan@example.com", "Forest Trekking", 18, 2, "confirmed", 11, -6],
  ["Dara Kim", "dara.kim@example.com", "Community Visit", 19, 4, "pending", 10, -5],
  ["Sarah Johnson", "sarah.j@example.com", "Bird Watching", 20, 2, "confirmed", 9, -9],
  ["Vanna Srey", "vanna.srey@example.com", "Nature Camping", 22, 3, "pending", 8, -4],
  ["Alex Morgan", "alex.m@example.com", "Forest Trekking", 23, 1, "confirmed", 7, -12],
  ["Chanthou Meas", "chanthou.m@example.com", "Mountain Hike", 26, 5, "cancelled", 6, -3],
  ["Nita Sok", "nita.sok@example.com", "Community Visit", 28, 2, "confirmed", 5, -19],
  ["Tom Becker", "tom.b@example.com", "Bird Watching", 30, 2, "pending", 4, -8],
  ["Sreyneang Lim", "sreyneang.l@example.com", "Nature Camping", 33, 6, "confirmed", 3, -26],
  ["Daniel Park", "daniel.p@example.com", "Forest Trekking", 35, 2, "pending", 2, -11],
  ["Bopha Heng", "bopha.h@example.com", "Community Visit", 38, 4, "confirmed", 1, -16],
  ["Marcus Lee", "marcus.lee@example.com", "Mountain Hike", 41, 3, "confirmed", 0, -2],
  ["Kunthea Nov", "kunthea.n@example.com", "Forest Trekking", 44, 2, "pending", 0, -21],
  ["Elena Rossi", "elena.r@example.com", "Bird Watching", 47, 2, "confirmed", 0, -33],
];

function seed() {
  const bookings = seedBookings.map(
    ([name, email, experience, ref, guests, status, months, visitOffset], i) => {
      const dest =
        seedDestinations[i % seedDestinations.length];
      return {
        id: `bkg_seed${i + 1}`,
        ref: `CF-${1001 + i}`,
        name,
        email,
        phone: "",
        guests,
        date: daysFromNow(visitOffset),
        destinationId: dest.id,
        destinationName: dest.name,
        experience,
        notes: "",
        status,
        createdAt: monthsAgo(months, 5 + (i % 20)),
      };
    }
  );

  return {
    version: VERSION,
    meta: { seq: 1001 + seedBookings.length, visits: 0, createdAt: nowISO() },
    destinations: seedDestinations,
    experiences: seedExperiences,
    navigation: seedNavigation,
    reviews: seedReviews,
    faqs: seedFaqs,
    bookings,
    gallery: seedGallery,
    messages: [
      {
        id: "msg_seed1",
        name: "Lina Chea",
        email: "lina.chea@example.com",
        message:
          "Hello, we are a group of five students interested in a two-day forest walk in Prey Lang. Do you offer student rates?",
        read: false,
        createdAt: monthsAgo(0, 2),
      },
      {
        id: "msg_seed2",
        name: "Peter Novak",
        email: "peter.novak@example.com",
        message:
          "Could you tell me the best season to visit the Cardamom Mountains for bird watching?",
        read: false,
        createdAt: monthsAgo(0, 9),
      },
      {
        id: "msg_seed3",
        name: "Sophea Rin",
        email: "sophea.rin@example.com",
        message:
          "We would like to partner with your community tourism project in Ratanakiri. Who should we contact?",
        read: true,
        createdAt: monthsAgo(1, 21),
      },
    ],
    settings: {
      siteName: "Community Forest",
      siteTagline: "ECOTOURISM · CAMBODIA",
      contactEmail: "hello@communityforest.org",
      phone: "+855 (0) 00 000 000",
      address: "Phnom Penh, Cambodia",
      footerText:
        "Protect nature. Support communities. Travel responsibly.",
    },
    profile: {
      name: "Administrator",
      avatar: "",
    },
    auth: null,
  };
}

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

let cache = null;
const listeners = new Set();

function notify() {
  listeners.forEach((fn) => fn());
}

function save(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (err) {
    throw new Error(
      "Could not save data. Browser storage may be full (large images use a lot of space)."
    );
  }
}

function normalize(parsed) {
  if (!parsed || typeof parsed !== "object") return seed();
  const base = seed();
  const filled = {
    ...base,
    ...parsed,
    meta: { ...base.meta, ...(parsed.meta || {}) },
    settings: { ...base.settings, ...(parsed.settings || {}) },
    profile: { ...base.profile, ...(parsed.profile || {}) },
  };
  const lists = [
    "destinations",
    "bookings",
    "gallery",
    "messages",
    "experiences",
    "navigation",
    "reviews",
    "faqs",
  ];
  for (const key of lists) {
    if (!Array.isArray(filled[key])) filled[key] = base[key];
  }
  filled.version = VERSION;
  return filled;
}

export function getDb() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(DB_KEY);
    cache = raw ? normalize(JSON.parse(raw)) : seed();
  } catch {
    cache = seed();
  }
  return cache;
}

function commit(next) {
  cache = next;
  save(next);
  notify();
}

export function mutate(updater) {
  const next = updater(getDb());
  commit(next);
  return next;
}

export function resetDb() {
  try {
    localStorage.removeItem(DB_KEY);
  } catch {}
  cache = null;
  getDb();
  notify();
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useDb() {
  return useSyncExternalStore(subscribe, getDb, getDb);
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === DB_KEY) {
      cache = null;
      notify();
    }
  });
}

export function trackVisit() {
  mutate((db) => ({
    ...db,
    meta: { ...db.meta, visits: (db.meta.visits || 0) + 1 },
  }));
}

/* ------------------------------------------------------------------ */
/* Domain actions                                                      */
/* ------------------------------------------------------------------ */

export function addBooking(input) {
  let created;
  mutate((db) => {
    const seq = (db.meta.seq || 1001) + 1;
    const destination =
      db.destinations.find((d) => d.id === input.destinationId) || null;
    created = {
      id: uid("bkg"),
      ref: `CF-${seq}`,
      name: input.name.trim(),
      email: input.email.trim(),
      phone: (input.phone || "").trim(),
      guests: Number(input.guests) || 1,
      date: input.date,
      destinationId: destination?.id || "",
      destinationName: input.destinationName || destination?.name || "",
      experience: input.experience || "Forest visit",
      notes: (input.notes || "").trim(),
      status: "pending",
      createdAt: nowISO(),
    };
    return {
      ...db,
      meta: { ...db.meta, seq },
      bookings: [created, ...db.bookings],
    };
  });
  return created;
}

export function updateBooking(id, patch) {
  mutate((db) => ({
    ...db,
    bookings: db.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
  }));
}

export function deleteBooking(id) {
  mutate((db) => ({ ...db, bookings: db.bookings.filter((b) => b.id !== id) }));
}

export function addDestination(data) {
  const item = {
    id: uid("dst"),
    name: data.name.trim(),
    kh: (data.kh || "").trim(),
    location: data.location.trim(),
    type: data.type || "Forest & Wildlife",
    img: data.img?.trim() || image("photo-1441974231531-c6227db76b6e"),
    desc: (data.desc || "").trim(),
    active: data.active !== false,
    createdAt: nowISO(),
  };
  mutate((db) => ({ ...db, destinations: [item, ...db.destinations] }));
  return item;
}

export function updateDestination(id, patch) {
  mutate((db) => ({
    ...db,
    destinations: db.destinations.map((d) =>
      d.id === id ? { ...d, ...patch } : d
    ),
  }));
}

export function deleteDestination(id) {
  mutate((db) => ({
    ...db,
    destinations: db.destinations.filter((d) => d.id !== id),
  }));
}

export function addGalleryItem({ img, caption }) {
  const item = {
    id: uid("gal"),
    img,
    caption: (caption || "").trim() || "Untitled",
    createdAt: nowISO(),
  };
  mutate((db) => ({ ...db, gallery: [item, ...db.gallery] }));
  return item;
}

export function updateGalleryItem(id, patch) {
  mutate((db) => ({
    ...db,
    gallery: db.gallery.map((g) => (g.id === id ? { ...g, ...patch } : g)),
  }));
}

export function deleteGalleryItem(id) {
  mutate((db) => ({
    ...db,
    gallery: db.gallery.filter((g) => g.id !== id),
  }));
}

/* -------------------------- Experiences --------------------------- */

export function addExperience(data) {
  const item = {
    id: uid("exp"),
    icon: data.icon || "Leaf",
    title: data.title.trim(),
    kh: (data.kh || "").trim(),
    text: (data.text || "").trim(),
    active: data.active !== false,
    createdAt: nowISO(),
  };
  mutate((db) => ({ ...db, experiences: [...db.experiences, item] }));
  return item;
}

export function updateExperience(id, patch) {
  mutate((db) => ({
    ...db,
    experiences: db.experiences.map((e) =>
      e.id === id ? { ...e, ...patch } : e
    ),
  }));
}

export function deleteExperience(id) {
  mutate((db) => ({
    ...db,
    experiences: db.experiences.filter((e) => e.id !== id),
  }));
}

function moved(list, id, dir) {
  const index = list.findIndex((x) => x.id === id);
  const next = index + dir;
  if (index < 0 || next < 0 || next >= list.length) return list;
  const copy = [...list];
  [copy[index], copy[next]] = [copy[next], copy[index]];
  return copy;
}

export function moveExperience(id, dir) {
  mutate((db) => ({ ...db, experiences: moved(db.experiences, id, dir) }));
}

/* --------------------------- Navigation --------------------------- */

export function addNavItem(data) {
  const item = {
    id: uid("nav"),
    label: data.label.trim(),
    kh: (data.kh || "").trim(),
    kind: data.kind === "url" ? "url" : "section",
    target: (data.target || "").trim(),
    active: data.active !== false,
    createdAt: nowISO(),
  };
  mutate((db) => ({ ...db, navigation: [...db.navigation, item] }));
  return item;
}

export function updateNavItem(id, patch) {
  mutate((db) => ({
    ...db,
    navigation: db.navigation.map((n) =>
      n.id === id ? { ...n, ...patch } : n
    ),
  }));
}

export function deleteNavItem(id) {
  mutate((db) => ({
    ...db,
    navigation: db.navigation.filter((n) => n.id !== id),
  }));
}

export function moveNavItem(id, dir) {
  mutate((db) => ({ ...db, navigation: moved(db.navigation, id, dir) }));
}

/* ----------------------------- Reviews ---------------------------- */

export function addReview(data) {
  const item = {
    id: uid("rev"),
    name: data.name.trim(),
    country: (data.country || "").trim(),
    rating: Math.min(5, Math.max(1, Number(data.rating) || 5)),
    text: data.text.trim(),
    active: data.active !== false,
    createdAt: nowISO(),
  };
  mutate((db) => ({ ...db, reviews: [item, ...db.reviews] }));
  return item;
}

export function updateReview(id, patch) {
  mutate((db) => ({
    ...db,
    reviews: db.reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)),
  }));
}

export function deleteReview(id) {
  mutate((db) => ({
    ...db,
    reviews: db.reviews.filter((r) => r.id !== id),
  }));
}

/* ------------------------------- FAQ ------------------------------ */

export function addFaq(data) {
  const item = {
    id: uid("faq"),
    question: data.question.trim(),
    questionKh: (data.questionKh || "").trim(),
    answer: data.answer.trim(),
    answerKh: (data.answerKh || "").trim(),
    active: data.active !== false,
    createdAt: nowISO(),
  };
  mutate((db) => ({ ...db, faqs: [...db.faqs, item] }));
  return item;
}

export function updateFaq(id, patch) {
  mutate((db) => ({
    ...db,
    faqs: db.faqs.map((f) => (f.id === id ? { ...f, ...patch } : f)),
  }));
}

export function deleteFaq(id) {
  mutate((db) => ({ ...db, faqs: db.faqs.filter((f) => f.id !== id) }));
}

export function moveFaq(id, dir) {
  mutate((db) => ({ ...db, faqs: moved(db.faqs, id, dir) }));
}

export function addMessage(input) {
  const item = {
    id: uid("msg"),
    name: input.name.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
    read: false,
    createdAt: nowISO(),
  };
  mutate((db) => ({ ...db, messages: [item, ...db.messages] }));
  return item;
}

export function updateMessage(id, patch) {
  mutate((db) => ({
    ...db,
    messages: db.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
  }));
}

export function deleteMessage(id) {
  mutate((db) => ({
    ...db,
    messages: db.messages.filter((m) => m.id !== id),
  }));
}

export function saveSettings(patch) {
  mutate((db) => ({ ...db, settings: { ...db.settings, ...patch } }));
}

export function saveProfile(patch) {
  mutate((db) => ({ ...db, profile: { ...db.profile, ...patch } }));
}

export function importDb(parsed) {
  const next = normalize(parsed);
  commit(next);
}

/* ------------------------------------------------------------------ */
/* Auth (SHA-256 + random salt; demo-grade, client-side only)           */
/* ------------------------------------------------------------------ */

const toHex = (buffer) =>
  [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

function randomSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes.buffer);
}

// Fallback for non-secure contexts (e.g. file://) where crypto.subtle is missing.
function weakHash(text) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = (h1 ^ c) * 0x01000193;
    h2 = (h2 + c) * 0x85ebca6b;
    h1 >>>= 0;
    h2 >>>= 0;
  }
  return `${h1.toString(16)}${h2.toString(16)}`;
}

async function hashPassword(password, salt) {
  const data = `${salt}:${password}`;
  if (globalThis.crypto?.subtle) {
    try {
      return toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data)));
    } catch {}
  }
  return weakHash(data);
}

export async function signIn(email, password) {
  const cleanEmail = email.trim().toLowerCase();
  let auth = getDb().auth;

  if (!auth) {
    // First login bootstraps the demo administrator account.
    if (
      cleanEmail !== DEFAULT_ADMIN.email ||
      password !== DEFAULT_ADMIN.password
    ) {
      return { ok: false, error: "Invalid email or password." };
    }
    const salt = randomSalt();
    const hash = await hashPassword(password, salt);
    auth = { email: DEFAULT_ADMIN.email, salt, hash, updatedAt: nowISO() };
    mutate((db) => ({ ...db, auth }));
  }

  if (cleanEmail !== auth.email) {
    return { ok: false, error: "Invalid email or password." };
  }

  const hash = await hashPassword(password, auth.salt);
  if (hash !== auth.hash) {
    return { ok: false, error: "Invalid email or password." };
  }

  const session = {
    email: auth.email,
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, session };
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.expiresAt || parsed.expiresAt < Date.now()) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function signOut() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {}
}

export async function changeCredentials({ email, currentPassword, newPassword }) {
  const auth = getDb().auth;
  if (!auth) return { ok: false, error: "No administrator account found." };

  const currentHash = await hashPassword(currentPassword, auth.salt);
  if (currentHash !== auth.hash) {
    return { ok: false, error: "Current password is incorrect." };
  }

  const nextEmail = (email || auth.email).trim().toLowerCase();
  const salt = randomSalt();
  const password = newPassword || currentPassword;
  const hash = await hashPassword(password, salt);

  mutate((db) => ({
    ...db,
    auth: { email: nextEmail, salt, hash, updatedAt: nowISO() },
  }));
  sessionStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ email: nextEmail, expiresAt: Date.now() + 8 * 60 * 60 * 1000 })
  );
  return { ok: true };
}

/* ------------------------------------------------------------------ */
/* Derived helpers                                                     */
/* ------------------------------------------------------------------ */

export function monthlyBookings(bookings, months = 12) {
  const out = [];
  const base = new Date();
  base.setDate(1);
  base.setHours(0, 0, 0, 0);
  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(base);
    start.setMonth(start.getMonth() - i);
    const end = new Date(start);
    end.setMonth(end.getMonth() + 1);
    out.push({
      label: start.toLocaleDateString("en-US", { month: "short" }),
      full: start.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      count: bookings.filter((b) => {
        const t = new Date(b.createdAt).getTime();
        return t >= start.getTime() && t < end.getTime();
      }).length,
    });
  }
  return out;
}

export function bookingStats(bookings) {
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    confirmed: bookings.filter((b) => b.status === "confirmed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
    newThisWeek: bookings.filter((b) => new Date(b.createdAt).getTime() >= weekAgo)
      .length,
    guests: bookings
      .filter((b) => b.status !== "cancelled")
      .reduce((sum, b) => sum + (Number(b.guests) || 0), 0),
  };
}
