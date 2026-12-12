import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight, ArrowUpRight, Menu, X, Trees, Leaf, MapPin, CalendarDays,
  Users, Bird, Mountain, Camera, Compass, ShieldCheck, Heart, Globe2,
  ChevronDown, ChevronRight, Search, SlidersHorizontal, Plus, Download,
  LayoutDashboard, Images, Map, CalendarCheck, Settings, LogOut, Bell,
  TrendingUp, Eye, MoreHorizontal, Phone, Mail, Clock, Instagram, Facebook,
  Youtube, CheckCircle2, Sprout, TentTree, Waves, Binoculars, Footprints,
  Home, Info, BookOpen, MessageCircle, UserRound, Image as ImageIcon, Star
} from "lucide-react";
import "./styles.css";
import AdminRoot from "./admin/AdminRoot";
import { experienceIcon } from "./lib/icons";
import {
  addBooking,
  addMessage,
  image,
  trackVisit,
  useDb,
} from "./lib/db";
import { fmtDate, todayInput } from "./lib/format";

const copy = {
  EN: {
    nav: ["Home", "About us", "Destinations", "Experiences", "Gallery", "Contact"],
    eyebrow: "COMMUNITY-BASED ECOTOURISM · CAMBODIA",
    heroTitle: "Where the forest meets community.",
    heroText: "Discover the beauty of Cambodia's community forests, connect with local culture, and travel in a way that helps protect nature.",
    explore: "Explore destinations", book: "Plan your visit", scroll: "SCROLL TO EXPLORE",
    labelDest: "PLACES TO DISCOVER", destTitle: "Find your kind of wild.",
    destText: "From quiet forest trails to community-led nature experiences, every journey brings you closer to the natural world.",
    allPlaces: "View all destinations", experiences: "MEANINGFUL EXPERIENCES",
    expTitle: "Travel gently. Leave a positive footprint.",
    expText: "Go beyond sightseeing with experiences guided by local knowledge and a shared love for the forest.",
    story: "OUR STORY", storyTitle: "Conservation is a community effort.",
    storyText: "Community forests are more than protected landscapes. They are living places shaped by local knowledge, traditions, and people working together for a sustainable future.",
    learn: "Discover our story", gallery: "A GLIMPSE OF THE FOREST",
    galleryTitle: "Nature, in its own rhythm.", galleryText: "Little moments from the forest and the communities who care for it.",
    viewGallery: "Explore the gallery", impact: "OUR SHARED IMPACT",
    impactTitle: "Every visit can make a difference.",
    impactText: "Responsible tourism helps create opportunities for local families while supporting long-term forest conservation.",
    ctaTitle: "Your next meaningful journey starts here.",
    ctaText: "Come curious. Travel responsibly. Leave the forest better appreciated than you found it.",
    ctaButton: "Start planning", footerText: "Protect nature. Support communities. Travel responsibly.",
    about: "About the community", destinations: "Destinations", activities: "Experiences",
    booking: "Booking", contact: "Contact", admin: "Admin portal",
    bookTitle: "Plan your forest escape", bookText: "Tell us a little about your visit. We'll save your request and confirm it by email.",
    name: "Full name", email: "Email address", date: "Preferred date", guests: "Visitors",
    destination: "Choose destination", notes: "Anything we should know?", send: "Request booking",
    phone: "Phone number", required: "Please complete the required fields.",
    bookingSuccessTitle: "Request received", bookingSuccessText: "Your booking request has been saved. Our team will confirm it by email.",
    ref: "Booking reference", done: "Done",
    contactSuccess: "Thank you! Your message has been saved. We'll reply by email.",
    close: "Close", search: "Search destinations...", filters: "Filters", viewDetails: "View details",
    adminTitle: "Overview", adminSub: "Welcome back. Here's what's happening with your ecotourism website.",
    totalBookings: "Total bookings", destinationsCount: "Destinations", galleryItems: "Gallery items", visitors: "Website visitors",
    recent: "Recent bookings", seeAll: "See all", status: "Status", guest: "Guest", experience: "Experience",
    visitDate: "Visit date", actions: "Actions", confirmed: "Confirmed", pending: "Pending",
    dashboard: "Dashboard", manageDest: "Destinations", manageBooking: "Bookings", manageGallery: "Gallery",
    settings: "Settings", signOut: "Sign out", quickActions: "Quick actions", addDestination: "Add destination",
    uploadPhotos: "Upload photos", manageBookings: "Manage bookings", monthly: "Monthly visits",
    noResults: "No destinations match your search.", contactTitle: "Let's plan something meaningful.",
    contactText: "Have a question or want to learn more about visiting a community forest? We'd love to hear from you.",
    message: "Your message", sendMessage: "Send message", address: "Cambodia",
    reviewsEyebrow: "TRAVELLER STORIES", reviewsTitle: "Loved by curious travellers.",
    reviewsText: "Real words from guests who explored Cambodia's community forests with local guides.",
    faqEyebrow: "GOOD TO KNOW", faqTitle: "Frequently asked questions",
    faqText: "Everything you need to know before your visit.",
    sample: "Sample content for UI preview", demo: "DEMO UI"
  },
  KH: {
    nav: ["ទំព័រដើម", "អំពីយើង", "គោលដៅ", "បទពិសោធន៍", "វិចិត្រសាល", "ទំនាក់ទំនង"],
    eyebrow: "ទេសចរណ៍អេកូឡូស៊ីសហគមន៍ · កម្ពុជា",
    heroTitle: "កន្លែងដែលព្រៃឈើ និងសហគមន៍រួមគ្នា។",
    heroText: "ស្វែងយល់ពីសម្រស់ព្រៃឈើសហគមន៍នៅកម្ពុជា ភ្ជាប់ទំនាក់ទំនងជាមួយវប្បធម៌មូលដ្ឋាន និងធ្វើដំណើរដើម្បីជួយការពារធម្មជាតិ។",
    explore: "ស្វែងរកគោលដៅ", book: "រៀបចំដំណើរកម្សាន្ត", scroll: "រំកិលចុះក្រោម",
    labelDest: "ទីកន្លែងគួរឱ្យស្វែងយល់", destTitle: "ស្វែងរកសម្រស់ធម្មជាតិ។",
    destText: "ពីផ្លូវដើរក្នុងព្រៃដ៏ស្ងប់ស្ងាត់ ដល់បទពិសោធន៍ធម្មជាតិដែលដឹកនាំដោយសហគមន៍។",
    allPlaces: "មើលគោលដៅទាំងអស់", experiences: "បទពិសោធន៍ដ៏មានអត្ថន័យ",
    expTitle: "ធ្វើដំណើរដោយការយកចិត្តទុកដាក់។",
    expText: "ស្វែងយល់លើសពីការទស្សនា តាមរយៈបទពិសោធន៍ដែលដឹកនាំដោយចំណេះដឹងមូលដ្ឋាន និងការស្រឡាញ់ព្រៃឈើ។",
    story: "រឿងរ៉ាវរបស់យើង", storyTitle: "ការអភិរក្ស គឺជាការរួមចំណែករបស់សហគមន៍។",
    storyText: "ព្រៃឈើសហគមន៍មិនមែនគ្រាន់តែជាទេសភាពដែលត្រូវបានការពារទេ។ វាជាកន្លែងរស់រវើកដែលបង្កើតឡើងដោយចំណេះដឹង ប្រពៃណី និងមនុស្សក្នុងសហគមន៍។",
    learn: "ស្វែងយល់អំពីយើង", gallery: "ទិដ្ឋភាពពីព្រៃឈើ",
    galleryTitle: "ធម្មជាតិតាមចង្វាក់របស់វា។", galleryText: "ពេលវេលាដ៏ស្រស់ស្អាតពីព្រៃឈើ និងសហគមន៍ដែលថែរក្សាវា។",
    viewGallery: "មើលវិចិត្រសាល", impact: "ផលវិជ្ជមានរួមគ្នា",
    impactTitle: "រាល់ដំណើរទស្សនកិច្ចអាចបង្កើតការផ្លាស់ប្តូរ។",
    impactText: "ទេសចរណ៍ប្រកបដោយការទទួលខុសត្រូវ ជួយបង្កើតឱកាសសម្រាប់គ្រួសារក្នុងតំបន់ និងគាំទ្រការអភិរក្សព្រៃឈើ។",
    ctaTitle: "ដំណើរដ៏មានអត្ថន័យបន្ទាប់របស់អ្នកចាប់ផ្តើមនៅទីនេះ។",
    ctaText: "មកដោយចិត្តចង់ស្វែងយល់ ធ្វើដំណើរដោយការទទួលខុសត្រូវ និងគោរពធម្មជាតិ។",
    ctaButton: "ចាប់ផ្តើមរៀបចំ", footerText: "ការពារធម្មជាតិ · គាំទ្រសហគមន៍ · ទេសចរណ៍ប្រកបដោយការទទួលខុសត្រូវ",
    about: "អំពីសហគមន៍", destinations: "គោលដៅទេសចរណ៍", activities: "បទពិសោធន៍",
    booking: "ការកក់", contact: "ទំនាក់ទំនង", admin: "ប្រព័ន្ធគ្រប់គ្រង",
    bookTitle: "រៀបចំដំណើរកម្សាន្តក្នុងព្រៃ", bookText: "សូមបំពេញព័ត៌មានខ្លីៗអំពីដំណើររបស់អ្នក។ យើងនឹងរក្សាទុកសំណើ ហើយបញ្ជាក់តាមអ៊ីមែល។",
    name: "ឈ្មោះពេញ", email: "អ៊ីមែល", date: "កាលបរិច្ឆេទដែលចង់ទៅ", guests: "ចំនួនភ្ញៀវ",
    destination: "ជ្រើសរើសគោលដៅ", notes: "ព័ត៌មានបន្ថែម", send: "ផ្ញើសំណើកក់",
    phone: "លេខទូរស័ព្ទ", required: "សូមបំពេញព័ត៌មានចាំបាច់។",
    bookingSuccessTitle: "ទទួលបានសំណើរួចរាល់", bookingSuccessText: "សំណើកក់របស់អ្នកត្រូវបានរក្សាទុក។ ក្រុមការងារនឹងបញ្ជាក់តាមអ៊ីមែល។",
    ref: "លេខកូដកក់", done: "រួចរាល់",
    contactSuccess: "អរគុណ! សាររបស់អ្នកត្រូវបានរក្សាទុក។ យើងនឹងឆ្លើយតបតាមអ៊ីមែល។", close: "បិទ",
    search: "ស្វែងរកគោលដៅ...", filters: "តម្រង", viewDetails: "មើលព័ត៌មាន",
    adminTitle: "ទិដ្ឋភាពទូទៅ", adminSub: "សូមស្វាគមន៍មកកាន់ប្រព័ន្ធគ្រប់គ្រងគេហទំព័រទេសចរណ៍អេកូឡូស៊ី។",
    totalBookings: "ការកក់សរុប", destinationsCount: "គោលដៅ", galleryItems: "រូបភាព", visitors: "អ្នកចូលមើល",
    recent: "ការកក់ថ្មីៗ", seeAll: "មើលទាំងអស់", status: "ស្ថានភាព", guest: "ភ្ញៀវ", experience: "បទពិសោធន៍",
    visitDate: "ថ្ងៃទៅទស្សនា", actions: "សកម្មភាព", confirmed: "បានបញ្ជាក់", pending: "រង់ចាំ",
    dashboard: "ផ្ទាំងគ្រប់គ្រង", manageDest: "គោលដៅ", manageBooking: "ការកក់", manageGallery: "វិចិត្រសាល",
    settings: "ការកំណត់", signOut: "ចាកចេញ", quickActions: "សកម្មភាពរហ័ស", addDestination: "បន្ថែមគោលដៅ",
    uploadPhotos: "បញ្ចូលរូបភាព", manageBookings: "គ្រប់គ្រងការកក់", monthly: "អ្នកចូលមើលប្រចាំខែ",
    noResults: "មិនមានគោលដៅដែលត្រូវនឹងការស្វែងរកទេ។", contactTitle: "តោះរៀបចំដំណើរដ៏មានអត្ថន័យ។",
    contactText: "ប្រសិនបើអ្នកមានសំណួរ ឬចង់ដឹងបន្ថែមអំពីការទស្សនាព្រៃឈើសហគមន៍ សូមទាក់ទងមកយើង។",
    message: "សាររបស់អ្នក", sendMessage: "ផ្ញើសារ", address: "ប្រទេសកម្ពុជា",
    reviewsEyebrow: "រឿងរ៉ាវអ្នកធ្វើដំណើរ", reviewsTitle: "ទទួលបានការស្រឡាញ់ពីភ្ញៀវដែលចង់ស្វែងយល់។",
    reviewsText: "មតិពិតពីភ្ញៀវដែលបានទស្សនាព្រៃឈើសហគមន៍កម្ពុជា ជាមួយមគ្គុទ្ទេសក៍មូលដ្ឋាន។",
    faqEyebrow: "គួរដឹង", faqTitle: "សំណួរញឹកញាប់",
    faqText: "អ្វីៗដែលអ្នកគួរដឹងមុនពេលទស្សនា។",
    sample: "ព័ត៌មានគំរូសម្រាប់ UI", demo: "គំរូ UI"
  }
};

const isFileMode = window.location.protocol === "file:";
const hashRouting = isFileMode || /^#\//.test(window.location.hash);
const isAdminLocation = () =>
  /^#\/?admin(\/|$)/i.test(window.location.hash) || /\/admin\/?$/i.test(window.location.pathname);

function siteBase() {
  const path = window.location.pathname;
  const idx = path.toLowerCase().indexOf("/admin");
  if (idx >= 0) return path.slice(0, idx + 1);
  return path.endsWith("/") ? path : path.slice(0, path.lastIndexOf("/") + 1);
}

function App() {
  const [lang, setLang] = useState("EN");
  const [admin, setAdmin] = useState(isAdminLocation);
  const [menuOpen, setMenuOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [activeSection, setActiveSection] = useState("home");
  const db = useDb();
  const t = copy[lang];

  useEffect(() => { trackVisit(); }, []);

  useEffect(() => {
    document.title = admin ? "Admin · Community Forest Ecotourism" : "Community Forest Ecotourism";
  }, [admin]);

  useEffect(() => {
    const sync = () => {
      setAdmin(isAdminLocation());
      setMenuOpen(false);
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const sectionIds = ["home", "about", "destinations", "experiences", "gallery", "reviews", "faq", "contact"];
  const liveNavigation = useMemo(
    () => db.navigation.filter((n) => n.active !== false),
    [db.navigation]
  );
  const navItems = useMemo(
    () =>
      liveNavigation.map((n) => ({
        id: n.id,
        label: lang === "KH" ? n.kh || n.label : n.label,
        kind: n.kind === "url" ? "url" : "section",
        target: n.target,
      })),
    [liveNavigation, lang]
  );

  const scrollTo = (id) => {
    setMenuOpen(false);
    if (id === "home") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 82;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (admin) return;
    const onScroll = () => {
      const offset = 120;
      let current = "home";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= offset) current = id;
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [admin]);

  const openBooking = () => setBookingOpen(true);

  const openAdmin = () => {
    setAdmin(true);
    setMenuOpen(false);
    if (hashRouting) {
      window.history.pushState({ page: "admin" }, "", "#/admin");
    } else {
      window.history.pushState({ page: "admin" }, "", `${siteBase()}admin`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeAdmin = () => {
    setAdmin(false);
    setActiveSection("home");
    if (isFileMode) {
      if (window.location.hash !== "#/") window.location.hash = "#/";
    } else if (hashRouting) {
      window.history.replaceState({ page: "site" }, "", window.location.pathname + window.location.search);
    } else {
      window.history.replaceState({ page: "site" }, "", siteBase() || "/");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const liveDestinations = useMemo(() => db.destinations.filter(d => d.active !== false), [db.destinations]);
  const filtered = useMemo(() => liveDestinations.filter(d => {
    const matches = `${d.name} ${d.kh} ${d.location} ${d.type}`.toLowerCase().includes(query.toLowerCase());
    const category = activeFilter === "All" || d.type.toLowerCase().includes(activeFilter.toLowerCase());
    return matches && category;
  }), [liveDestinations, query, activeFilter]);

  const liveExperiences = useMemo(() => db.experiences.filter((e) => e.active !== false), [db.experiences]);
  const liveReviews = useMemo(() => db.reviews.filter((r) => r.active !== false), [db.reviews]);
  const liveFaqs = useMemo(() => db.faqs.filter((f) => f.active !== false), [db.faqs]);

  return <div className={lang === "KH" ? "app khmer" : "app"}>
    {!admin ? <>
      <header className="site-header">
        <div className="container nav-wrap">
          <button className="brand" onClick={() => scrollTo("home")} aria-label="Home">
            <span className="brand-mark"><Trees size={25}/></span>
            <span className="brand-copy"><strong>{(db.settings.siteName || "Community Forest").toUpperCase()}</strong><small>{db.settings.siteTagline || "ECOTOURISM · CAMBODIA"}</small></span>
          </button>
          <nav className="desktop-nav">
            {navItems.map((n)=>n.kind==="url"
              ? <a key={n.id} href={n.target} target="_blank" rel="noreferrer">{n.label}</a>
              : <button key={n.id} className={activeSection===n.target?"active":""} onClick={()=>scrollTo(n.target)}>{n.label}</button>)}
          </nav>
          <div className="nav-actions">
            <button className="language-btn" onClick={()=>setLang(lang==="EN"?"KH":"EN")}><Globe2 size={16}/>{lang==="EN"?"ខ្មែរ":"English"}<ChevronDown size={14}/></button>
            <button className="btn btn-dark btn-small nav-book" onClick={openBooking}>{t.book}<ArrowUpRight size={15}/></button>
            <button className="mobile-menu" onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?<X/>:<Menu/>}</button>
          </div>
        </div>
        {menuOpen && <div className="mobile-nav">{navItems.map((n)=>n.kind==="url"?<a key={n.id} href={n.target} target="_blank" rel="noreferrer">{n.label}<ArrowRight size={15}/></a>:<button key={n.id} onClick={()=>scrollTo(n.target)}>{n.label}<ArrowRight size={15}/></button>)}</div>}
      </header>

      <main id="home">
        <section className="hero">
          <img className="hero-img" src={image("photo-1448375240586-882707db888b",2200)} alt="Sunlight through a lush forest"/>
          <div className="hero-overlay"></div>
          <div className="container hero-content">
            <div className="eyebrow light"><span></span>{t.eyebrow}</div>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroText}</p>
            <div className="hero-buttons"><button className="btn btn-lime" onClick={()=>scrollTo("destinations")}>{t.explore}<ArrowUpRight size={17}/></button><button className="btn btn-glass" onClick={openBooking}>{t.book}<ArrowRight size={16}/></button></div>
            <div className="hero-bottom"><span><MapPin size={15}/> CAMBODIA · SOUTHEAST ASIA</span><button className="hero-scroll" onClick={()=>scrollTo("about")}>{t.scroll} ↓</button></div>
          </div>
          <div className="hero-stamp"><Trees size={22}/><span>TRAVEL<br/>WITH CARE</span></div>
        </section>

        <section className="intro-strip">
          <div className="container strip-inner"><span><Leaf/> Nature first</span><span><Users/> Community led</span><span><ShieldCheck/> Conservation focused</span><span><Heart/> Travel responsibly</span></div>
        </section>

        <section id="about" className="story-section container single-about">
          <div className="story-image"><img src={image("photo-1472396961693-142e6e269027",1200)} alt="Wild deer in a natural forest"/><div className="image-note"><Sprout size={19}/><span>ROOTED IN NATURE<br/><b>GROWING TOGETHER</b></span></div></div>
          <div className="story-copy"><div className="eyebrow"><span></span>{t.story}</div><h2>{t.storyTitle}</h2><p>{t.storyText}</p><p className="story-extra">We believe ecotourism can create a positive connection between visitors, local communities and the natural environment.</p><div className="story-points"><span><CheckCircle2/> Local knowledge matters</span><span><CheckCircle2/> Nature deserves respect</span></div><button className="btn btn-dark" onClick={openBooking}>{t.book}<ArrowUpRight size={17}/></button></div>
        </section>

        <section id="destinations" className="section container">
          <div className="section-heading">
            <div><div className="eyebrow"><span></span>{t.labelDest}</div><h2>{t.destTitle}</h2><p>{t.destText}</p></div>
          </div>
          <div className="destination-tools">
            <div className="search-box"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/></div>
            <div className="filter-pills">{["All","Forest","Mountain","Community"].map(f=><button key={f} className={activeFilter===f?"selected":""} onClick={()=>setActiveFilter(f)}>{f}</button>)}</div>
          </div>
          <div className="listing-grid">
            {filtered.map(d=><article className="listing-card" key={d.id}>
              <div className="listing-image"><img src={d.img} alt={d.name}/><span>{d.type}</span></div>
              <div className="listing-content"><small><MapPin size={13}/>{d.location}</small><h3>{lang==="KH"?(d.kh||d.name):d.name}</h3><p>{d.desc}</p><button className="text-link" onClick={openBooking}>{t.book}<ArrowUpRight size={16}/></button></div>
            </article>)}
          </div>
          {filtered.length===0&&<div className="empty-state">{t.noResults}</div>}
        </section>

        <section id="experiences" className="experience-section">
          <div className="container">
            <div className="section-heading light-heading"><div><div className="eyebrow light"><span></span>{t.experiences}</div><h2>{t.expTitle}</h2><p>{t.expText}</p></div></div>
            <div className="experience-grid">{liveExperiences.map((e,i)=>{const Icon=experienceIcon(e.icon);return <article className="experience-card" key={e.id}><span className="experience-number">0{i+1}</span><div className="experience-icon"><Icon size={25}/></div><h3>{lang==="KH"?(e.kh||e.title):e.title}</h3><p>{e.text}</p><ArrowUpRight className="experience-arrow" size={19}/></article>})}</div>
            {liveExperiences.length===0&&<div className="empty-state light-empty">New experiences are coming soon.</div>}
          </div>
        </section>

        <section className="values-band"><div className="container values-grid">{[{i:Leaf,t:"Care for nature",d:"Respect ecosystems and protect biodiversity."},{i:Users,t:"Community first",d:"Celebrate local knowledge and opportunities."},{i:Heart,t:"Travel with purpose",d:"Create positive and lasting connections."}].map(v=>{const I=v.i;return <div key={v.t}><I/><h3>{v.t}</h3><p>{v.d}</p></div>})}</div></section>

        <section id="gallery" className="gallery-section">
          <div className="container">
            <div className="section-heading"><div><div className="eyebrow"><span></span>{t.gallery}</div><h2>{t.galleryTitle}</h2><p>{t.galleryText}</p></div></div>
            <div className="full-gallery">{db.gallery.map((p,i)=><div key={p.id} className={`full-gallery-item full-${i % 6}`}><img src={p.img} alt={p.caption}/><span>{p.caption}</span></div>)}</div>
            {db.gallery.length===0&&<div className="empty-state">No photos yet.</div>}
          </div>
        </section>

        <section id="reviews" className="reviews-section">
          <div className="container">
            <div className="section-heading"><div><div className="eyebrow"><span></span>{t.reviewsEyebrow}</div><h2>{t.reviewsTitle}</h2><p>{t.reviewsText}</p></div></div>
            <div className="reviews-grid">
              {liveReviews.map((r) => {
                const initials = r.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
                const rating = Number(r.rating) || 5;
                return <article className="review-card" key={r.id}>
                  <div className="review-stars">{[0,1,2,3,4].map((i) => <Star key={i} size={14} className={i < rating ? "filled" : ""}/>)}</div>
                  <p>“{r.text}”</p>
                  <div className="review-author"><span className="review-avatar">{initials || "V"}</span><div><b>{r.name}</b><small>{r.country}</small></div></div>
                </article>;
              })}
            </div>
            {liveReviews.length===0&&<div className="empty-state">No reviews yet.</div>}
          </div>
        </section>

        <section id="faq" className="faq-section">
          <div className="container faq-layout">
            <div className="faq-copy"><div className="eyebrow"><span></span>{t.faqEyebrow}</div><h2>{t.faqTitle}</h2><p>{t.faqText}</p></div>
            <div className="faq-list">
              {liveFaqs.map((f) => {
                const q = lang==="KH" ? (f.questionKh || f.question) : f.question;
                const a = lang==="KH" ? (f.answerKh || f.answer) : f.answer;
                return <details className="faq-item" key={f.id}><summary>{q}<ChevronDown size={17}/></summary><p>{a}</p></details>;
              })}
              {liveFaqs.length===0&&<div className="empty-state">No questions yet.</div>}
            </div>
          </div>
        </section>

        <section className="impact-section"><div className="container impact-inner"><div><div className="eyebrow light"><span></span>{t.impact}</div><h2>{t.impactTitle}</h2><p>{t.impactText}</p></div><div className="impact-stats"><div><strong>01</strong><span>Nature<br/>conservation</span></div><div><strong>02</strong><span>Community<br/>opportunity</span></div><div><strong>03</strong><span>Responsible<br/>travel</span></div></div></div></section>

        <section id="contact" className="page-section container contact-layout single-contact">
          <div><PageTitle eyebrow="GET IN TOUCH" title={t.contactTitle} text={t.contactText}/><div className="contact-details"><span><MapPin/> {db.settings.address}</span><span><Mail/> {db.settings.contactEmail}</span><span><Phone/> {db.settings.phone}</span></div></div>
          <ContactForm t={t}/>
        </section>

        <CallToAction t={t} onClick={openBooking}/>
      </main>

      <Footer t={t} settings={db.settings} navItems={navItems} onNavigate={scrollTo} onAdmin={openAdmin}/>
      <button className="admin-shortcut" onClick={openAdmin}><LayoutDashboard size={16}/> {t.admin}</button>
    </> : <AdminRoot onExit={closeAdmin}/>}

    {bookingOpen && <BookingModal t={t} lang={lang} destinations={liveDestinations} onClose={()=>setBookingOpen(false)}/>}
  </div>;
}
function PageTitle({eyebrow,title,text}) { return <div className="page-title"><div className="eyebrow"><span></span>{eyebrow}</div><h1>{title}</h1><p>{text}</p></div>; }

function CallToAction({t,onClick}) { return <section className="cta-section"><div className="container cta-inner"><div><div className="eyebrow light"><span></span>YOUR JOURNEY MATTERS</div><h2>{t.ctaTitle}</h2><p>{t.ctaText}</p></div><button className="btn btn-lime" onClick={onClick}>{t.ctaButton}<ArrowUpRight size={17}/></button></div></section>; }

function ContactForm({t}) {
  const [form,setForm]=useState({name:"",email:"",message:""});
  const [sent,setSent]=useState(false);
  const submit=(e)=>{
    e.preventDefault();
    if(!form.name.trim()||!form.email.trim()||!form.message.trim()) return;
    addMessage(form);
    setForm({name:"",email:"",message:""});
    setSent(true);
  };
  return <form className="contact-form" onSubmit={submit}><label>{t.name}<input required value={form.name} onChange={e=>{setSent(false);setForm({...form,name:e.target.value})}} placeholder="Your name"/></label><label>{t.email}<input required type="email" value={form.email} onChange={e=>{setSent(false);setForm({...form,email:e.target.value})}} placeholder="you@example.com"/></label><label>{t.message}<textarea required rows="5" value={form.message} onChange={e=>{setSent(false);setForm({...form,message:e.target.value})}} placeholder="Write your message..."/></label><button className="btn btn-dark" type="submit">{t.sendMessage}<ArrowUpRight size={17}/></button>{sent?<small className="form-note success-note">{t.contactSuccess}</small>:<small className="form-note">Saved to the admin inbox in this browser.</small>}</form>;
}

function BookingModal({t,lang,destinations,onClose}) {
  const [form,setForm]=useState({name:"",email:"",phone:"",date:"",guests:"2",destinationId:destinations[0]?.id||"",notes:""});
  const [error,setError]=useState("");
  const [created,setCreated]=useState(null);
  const set=(key)=>(e)=>{setError("");setForm(f=>({...f,[key]:e.target.value}));};
  const submit=(e)=>{
    e.preventDefault();
    if(!form.name.trim()||!form.email.trim()||!form.date){setError(t.required);return;}
    try{
      const chosen=destinations.find(d=>d.id===form.destinationId);
      const booking=addBooking({...form,guests:form.guests==="5+"?5:Number(form.guests),experience:chosen?.type||"Forest visit"});
      setCreated(booking);
    }catch(err){setError(err.message);}
  };
  return <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&onClose()}><div className="booking-modal"><button className="modal-close" onClick={onClose}><X/></button>
    {created ? <div className="booking-success"><span className="success-icon"><CheckCircle2 size={26}/></span><div className="eyebrow"><span/>{t.booking}</div><h2>{t.bookingSuccessTitle}</h2><p>{t.bookingSuccessText}</p><div className="success-ref"><span>{t.ref}</span><b>{created.ref}</b></div><div className="success-meta"><span><CalendarDays size={14}/>{fmtDate(form.date)}</span><span><Users size={14}/>{form.guests}</span></div><button className="btn btn-dark" onClick={onClose}>{t.done}<ArrowRight size={16}/></button><small className="form-note">Your request is in the admin dashboard with status “pending”.</small></div>
    : <><div className="eyebrow"><span/>{t.booking}</div><h2>{t.bookTitle}</h2><p>{t.bookText}</p><form onSubmit={submit}><div className="form-grid">
      <label>{t.name}<input required value={form.name} onChange={set("name")} placeholder={lang==="KH"?"បញ្ចូលឈ្មោះ":"Your full name"}/></label>
      <label>{t.email}<input required type="email" value={form.email} onChange={set("email")} placeholder="you@example.com"/></label>
      <label>{t.phone}<input type="tel" value={form.phone} onChange={set("phone")} placeholder="+855 …"/></label>
      <label>{t.date}<input required type="date" min={todayInput()} value={form.date} onChange={set("date")}/></label>
      <label>{t.guests}<select value={form.guests} onChange={set("guests")}><option>1</option><option>2</option><option>3</option><option>4</option><option>5+</option></select></label>
      <label className="full-field">{t.destination}<select value={form.destinationId} onChange={set("destinationId")}>{destinations.length?destinations.map(d=><option key={d.id} value={d.id}>{lang==="KH"?(d.kh||d.name):d.name}</option>):<option value="">—</option>}</select></label>
      <label className="full-field">{t.notes}<textarea rows="3" value={form.notes} onChange={set("notes")} placeholder="Tell us about your plans..."/></label>
    </div>{error?<p className="ui-inline-error modal-error">{error}</p>:null}<div className="modal-actions"><button type="button" className="btn btn-outline" onClick={onClose}>{t.close}</button><button type="submit" className="btn btn-dark" disabled={!destinations.length}>{t.send}<ArrowRight size={16}/></button></div><small className="form-note">Saved to this browser and visible in the admin dashboard.</small></form></>}
  </div></div>;
}
function Footer({t,settings,navItems,onNavigate,onAdmin}) {
  return <footer className="footer"><div className="container"><div className="footer-main"><div className="footer-brand"><div className="brand footer-logo"><span className="brand-mark"><Trees/></span><span className="brand-copy"><strong>{(settings.siteName||"Community Forest").toUpperCase()}</strong><small>{settings.siteTagline||"ECOTOURISM · CAMBODIA"}</small></span></div><p>{settings.footerText||t.footerText}</p><div className="socials"><a href="#instagram" aria-label="Instagram"><Instagram/></a><a href="#facebook" aria-label="Facebook"><Facebook/></a><a href="#youtube" aria-label="YouTube"><Youtube/></a></div></div><div className="footer-links"><h4>EXPLORE</h4>{navItems.map((n)=>n.kind==="url"?<a key={n.id} href={n.target} target="_blank" rel="noreferrer">{n.label}</a>:<button key={n.id} onClick={()=>onNavigate(n.target)}>{n.label}</button>)}</div><div className="footer-links"><h4>GET IN TOUCH</h4><span><MapPin/> {settings.address}</span><span><Mail/> {settings.contactEmail}</span><button onClick={()=>onNavigate("contact")}>Contact us <ArrowUpRight/></button></div></div><div className="footer-bottom"><span>© 2026 Community Forest Ecotourism</span><span>{settings.footerText||t.footerText}</span><button onClick={onAdmin}>Admin portal <ArrowUpRight size={14}/></button></div></div></footer>;
}

createRoot(document.getElementById("root")).render(<App/>);