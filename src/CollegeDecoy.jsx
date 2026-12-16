import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  Lock,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { isDesktopAppMode } from './utils/desktopApp.js';

const UNIVERSITY_FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpath d='M8 8h48v24c0 15-10 23-24 28C18 55 8 47 8 32V8z' fill='%230d3320' stroke='%23c59b38' stroke-width='4'/%3E%3Cpath d='M20 20c5 0 9 2 12 5 3-3 7-5 12-5v18c-5 0-9 2-12 5-3-3-7-5-12-5V20z' fill='%23ffffff'/%3E%3C/svg%3E";

const NAV_TABS = [
  { id: 'discover', label: 'Search & Discover' },
  { id: 'databases', label: 'Databases A–Z' },
  { id: 'reserves', label: 'Course Reserves' },
  { id: 'guides', label: 'Citation & Research Guides' },
  { id: 'hours', label: 'Hours & Study Spaces' },
];

const SEARCH_SCOPES = [
  { id: 'all', label: 'Everything' },
  { id: 'articles', label: 'Peer-Reviewed Articles' },
  { id: 'books', label: 'Books & Media' },
  { id: 'reserves', label: 'Course Reserves' },
  { id: 'archives', label: 'Digital Archives' },
];

const DATABASES = [
  {
    name: 'JSTOR Archival Journals',
    subject: 'Humanities & Social Sciences',
    coverage: '1870–present',
    access: 'Full Text • Campus & Proxy',
    desc: 'Peer-reviewed archival collections across history, literature, economics, and political science.',
  },
  {
    name: 'IEEE Xplore Digital Library',
    subject: 'Computer Science & Engineering',
    coverage: '1988–present',
    access: 'Full Text • Peer-Reviewed',
    desc: 'IEEE and IET technical journals, conference proceedings, and active engineering standards.',
  },
  {
    name: 'PubMed Central (PMC)',
    subject: 'Biomedical & Life Sciences',
    coverage: '1950–present',
    access: 'Open & Institutional Access',
    desc: 'Indexed clinical studies, molecular biology manuscripts, and public health periodicals.',
  },
  {
    name: 'ProQuest Dissertations & Theses Global',
    subject: 'Multidisciplinary Research',
    coverage: '1938–present',
    access: 'Full Text PDF',
    desc: 'Comprehensive repository of graduate theses, doctoral dissertations, and committee abstracts.',
  },
  {
    name: 'EBSCO Academic Search Complete',
    subject: 'General Reference',
    coverage: '1965–present',
    access: 'Full Text • 8,500+ Journals',
    desc: 'Core undergraduate discovery database spanning STEM, education, nursing, and communications.',
  },
  {
    name: 'Web of Science Core Collection',
    subject: 'Citation Indexing & Analytics',
    coverage: '1975–present',
    access: 'Citation Index • Impact Metrics',
    desc: 'Cross-disciplinary citation network covering Science, Social Sciences, and Arts & Humanities.',
  },
  {
    name: 'ACM Digital Library',
    subject: 'Computing & Information Technology',
    coverage: '1954–present',
    access: 'Full Text • Campus & Proxy',
    desc: 'Full-text archive of Association for Computing Machinery journals, SIG proceedings, and magazines.',
  },
  {
    name: 'LexisNexis Uni',
    subject: 'Law, Policy & News',
    coverage: '1980–present',
    access: 'Legal & News Archive',
    desc: 'Federal and state case law, statutory codes, legislative histories, and major newspapers.',
  },
];

const SAMPLE_CATALOG = [
  {
    title: 'Introduction to Algorithms (4th ed.)',
    author: 'Cormen, Thomas H., Charles E. Leiserson, Ronald L. Rivest, & Clifford Stein',
    year: '2022',
    type: 'Book • MIT Press',
    location: 'Founders Main Stacks — QA76.6 .C662 2022',
    status: 'Available (3 of 4 copies)',
  },
  {
    title: 'Campbell Biology (12th ed.)',
    author: 'Urry, Lisa A., Michael L. Cain, Steven A. Wasserman, & Peter V. Minorsky',
    year: '2021',
    type: 'Course Reserve • Pearson',
    location: 'Circulation Desk Reserve — QH308.2 .C34 2021',
    status: '2-Hour Library Use Only',
  },
  {
    title: 'Principles of Macroeconomics & Monetary Policy',
    author: 'Mankiw, N. Gregory',
    year: '2023',
    type: 'Book & eBook',
    location: 'Founders 3rd Floor — HB172.5 .M36 2023',
    status: 'Online Full Text Available',
  },
  {
    title: 'Organic Chemistry: Structure, Mechanism, and Synthesis',
    author: 'Clayden, Jonathan, Nick Greeves, & Stuart Warren',
    year: '2020',
    type: 'Book • Oxford University Press',
    location: 'Science Annex Stacks — QD251.3 .C53 2020',
    status: 'Available',
  },
  {
    title: 'Global Climate Systems and Atmospheric Modeling Since 1990',
    author: 'Journal of Applied Environmental Research, Vol. 44(3)',
    year: '2024',
    type: 'Peer-Reviewed Article',
    location: 'ScienceDirect & Web of Science Digital Holdings',
    status: 'Peer-Reviewed • Full Text PDF',
  },
  {
    title: 'Constitutional History and Civic Institutions in Modern America',
    author: 'Hargrove, Eleanor M.',
    year: '2021',
    type: 'Monograph • University Press',
    location: 'Founders 4th Floor — JK31 .H37 2021',
    status: 'Available',
  },
];

const COURSE_RESERVES = [
  {
    course: 'CSCI 201',
    title: 'Data Structures & Algorithm Analysis',
    instructor: 'Prof. D. Takahashi',
    text: 'Introduction to Algorithms (4th ed.)',
    callNo: 'QA76.6 .C662',
    loan: '2-Hour Desk Loan',
  },
  {
    course: 'BIOL 114',
    title: 'Cellular & Molecular Foundations',
    instructor: 'Dr. R. Subramanian',
    text: 'Campbell Biology (12th ed.)',
    callNo: 'QH308.2 .C34',
    loan: '2-Hour Desk Loan',
  },
  {
    course: 'ECON 102',
    title: 'Macroeconomic Analysis',
    instructor: 'Prof. M. Lindqvist',
    text: 'Principles of Macroeconomics',
    callNo: 'HB172.5 .M36',
    loan: 'eBook + Print Reserve',
  },
  {
    course: 'HIST 305',
    title: 'Constitutional Foundations Seminar',
    instructor: 'Dr. H. Carmichael',
    text: 'Constitutional History & Civic Institutions',
    callNo: 'JK31 .H37',
    loan: '24-Hour Reserve',
  },
  {
    course: 'CHEM 221',
    title: 'Organic Synthesis I',
    instructor: 'Dr. L. Castellano',
    text: 'Organic Chemistry (Clayden et al.)',
    callNo: 'QD251.3 .C53',
    loan: '2-Hour Desk Loan',
  },
];

const INITIAL_ROOMS = [
  { id: '204B', name: 'Room 204B — North Quiet Wing', capacity: '4 Seats', equipment: 'Power Outlets', available: true },
  { id: '310A', name: 'Room 310A — Digital Media Lab', capacity: '6 Seats', equipment: 'Dual 4K Monitor + Webcam', available: false, until: '2:00 PM' },
  { id: '312C', name: 'Room 312C — Collaborative Suite', capacity: '6 Seats', equipment: 'Glass Whiteboard + HDMI', available: true },
  { id: '408D', name: 'Room 408D — Graduate Seminar Room', capacity: '10 Seats', equipment: 'Conference Display', available: true },
];

const BRANCH_HOURS = [
  { branch: 'Founders Memorial Library (Main)', hours: '7:30 AM – 11:00 PM', open: true },
  { branch: 'Science & Engineering Annex', hours: '8:00 AM – 10:00 PM', open: true },
  { branch: 'Special Collections & Archives', hours: '9:00 AM – 5:00 PM', open: true },
  { branch: '24/7 Learning Commons (NSU ID)', hours: 'Open 24 Hours', open: true },
];

export default function CollegeDecoy({ children }) {
  const [desktopMode] = useState(() => isDesktopAppMode());
  const [unlocked, setUnlocked] = useState(() => isDesktopAppMode());
  const [activeTab, setActiveTab] = useState('discover');
  const [searchScope, setSearchScope] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [dbFilter, setDbFilter] = useState('');
  const [reserveFilter, setReserveFilter] = useState('');
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [portalNotice, setPortalNotice] = useState(null);

  const SECRET_CODE = 'dec2026';

  useEffect(() => {
    if (desktopMode) {
      document.title = 'Recess Arcade';
      let linkEl = document.querySelector("link[rel~='icon']");
      if (!linkEl) {
        linkEl = document.createElement('link');
        linkEl.rel = 'icon';
        document.head.appendChild(linkEl);
      }
      linkEl.href = '/pwa-192x192.png';
      return;
    }

    if (!unlocked) {
      document.title = 'Northbridge State University — University Libraries';
      let linkEl = document.querySelector("link[rel~='icon']");
      if (!linkEl) {
        linkEl = document.createElement('link');
        linkEl.rel = 'icon';
        document.head.appendChild(linkEl);
      }
      linkEl.href = UNIVERSITY_FAVICON;
    }
  }, [unlocked, desktopMode]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && unlocked && !desktopMode) {
        setUnlocked(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [unlocked, desktopMode]);

  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = searchQuery.trim();
    if (!cleaned) {
      setSubmittedQuery('');
      return;
    }
    if (cleaned.toLowerCase() === SECRET_CODE) {
      setUnlocked(true);
      setSearchQuery('');
      setSubmittedQuery('');
      return;
    }
    setActiveTab('discover');
    setSubmittedQuery(cleaned);
  };

  const catalogMatches = useMemo(() => {
    if (!submittedQuery) return [];
    const q = submittedQuery.toLowerCase();
    return SAMPLE_CATALOG.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
    );
  }, [submittedQuery]);

  const filteredDatabases = useMemo(() => {
    const q = dbFilter.trim().toLowerCase();
    if (!q) return DATABASES;
    return DATABASES.filter(
      (db) =>
        db.name.toLowerCase().includes(q) ||
        db.subject.toLowerCase().includes(q) ||
        db.desc.toLowerCase().includes(q)
    );
  }, [dbFilter]);

  const filteredReserves = useMemo(() => {
    const q = reserveFilter.trim().toLowerCase();
    if (!q) return COURSE_RESERVES;
    return COURSE_RESERVES.filter(
      (item) =>
        item.course.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.instructor.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q)
    );
  }, [reserveFilter]);

  const handleToggleRoom = (roomId) => {
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, heldByGuest: !r.heldByGuest } : r))
    );
    setPortalNotice({
      title: 'Study Room Hold Request',
      body: 'Final confirmation requires authentication with your Northbridge NetID (@northbridge.edu) at the Circulation Kiosk or via NSU SSO.',
    });
  };

  const openSsoNotice = (serviceName) => {
    setPortalNotice({
      title: `${serviceName} — NSU Single Sign-On`,
      body: `Off-campus access to ${serviceName} is restricted to active Northbridge State University students, faculty, and staff via Shibboleth SSO.`,
    });
  };

  return (
    <AnimatePresence mode="wait" initial={false}>
      {unlocked ? (
        <motion.div
          key="unlocked-app"
          initial={{ opacity: 0, scale: 0.992 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      ) : (
        <motion.div
          key="decoy-gate"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="min-h-screen bg-[#f5f7f6] text-slate-900 font-sans antialiased flex flex-col"
        >
          {/* Institutional Top Utility Strip */}
          <div className="bg-[#0a291a] text-emerald-50/90 text-xs border-b border-emerald-950">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <span className="font-semibold tracking-wider uppercase text-white truncate">
                  Northbridge State University
                </span>
                <span className="hidden md:inline text-emerald-400/50">|</span>
                <div className="hidden md:flex items-center gap-4 text-emerald-100/80">
                  <button type="button" onClick={() => openSsoNotice('University Portal')} className="hover:text-white transition-colors">
                    northbridge.edu
                  </button>
                  <button type="button" onClick={() => openSsoNotice('Canvas LMS')} className="hover:text-white transition-colors">
                    Canvas LMS
                  </button>
                  <button type="button" onClick={() => openSsoNotice('Faculty & Staff Directory')} className="hover:text-white transition-colors">
                    Directory
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-emerald-200/90">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
                  Founders Library: Open until 11:00 PM
                </span>
                <button
                  type="button"
                  onClick={() => openSsoNotice('My Library Account')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#14472e] hover:bg-[#19593a] text-white font-medium transition-colors"
                >
                  <Lock className="w-3 h-3 text-amber-300" />
                  <span>My Library Account</span>
                </button>
              </div>
            </div>
          </div>

          {/* Official Library Masthead & Navigation */}
          <header className="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-30">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="py-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  {/* Engraved-Style University Crest */}
                  <svg
                    viewBox="0 0 64 64"
                    className="w-11 h-11 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M8 6h48v25c0 16.5-10.5 25-24 30C18.5 56 8 47.5 8 31V6z"
                      fill="#0d3320"
                      stroke="#b58d35"
                      strokeWidth="3.5"
                    />
                    <path
                      d="M20 19c4.5 0 8.5 1.8 12 4.8 3.5-3 7.5-4.8 12-4.8v19c-4.5 0-8.5 1.8-12 4.8-3.5-3-7.5-4.8-12-4.8V19z"
                      fill="#ffffff"
                    />
                    <line x1="32" y1="23.8" x2="32" y2="42.8" stroke="#0d3320" strokeWidth="2" />
                    <path d="M24 25h5M24 30h5M24 35h4M35 25h5M35 30h5M36 35h4" stroke="#0d3320" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8f6c22]">
                      Founders Memorial Library & Digital Commons
                    </div>
                    <h1
                      className="text-xl sm:text-2xl font-bold text-[#0d3320] tracking-tight leading-tight"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                    >
                      University Libraries
                    </h1>
                  </div>
                </div>

                <div className="flex items-center gap-5 text-xs text-slate-600">
                  <div className="hidden sm:flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#0d3320]" />
                    <span>Reference Desk: (802) 555-0194</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openSsoNotice('Ask a Librarian 24/7 Chat')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 font-semibold transition-colors"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#0d3320]" />
                    Ask a Librarian
                  </button>
                </div>
              </div>

              {/* Tab Navigation */}
              <nav aria-label="Library navigation" className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
                {NAV_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                        active
                          ? 'border-[#0d3320] text-[#0d3320]'
                          : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>
            </div>
          </header>

          {/* OneSearch Hero Banner */}
          <section className="bg-gradient-to-br from-[#0e3823] via-[#13462c] to-[#0b2a1a] text-white border-b-4 border-[#b58d35]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
              <div className="max-w-3xl">
                <div className="text-xs font-semibold uppercase tracking-widest text-amber-300/90 mb-1.5">
                  Academic Catalog & Electronic Holdings
                </div>
                <h2
                  className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-4"
                  style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                >
                  OneSearch Discovery
                </h2>

                {/* Scope Filter Tabs */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {SEARCH_SCOPES.map((scope) => {
                    const selected = searchScope === scope.id;
                    return (
                      <button
                        key={scope.id}
                        type="button"
                        onClick={() => setSearchScope(scope.id)}
                        className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                          selected
                            ? 'bg-white text-[#0d3320] shadow-xs'
                            : 'bg-white/10 text-emerald-50 hover:bg-white/20'
                        }`}
                      >
                        {scope.label}
                      </button>
                    );
                  })}
                </div>

                {/* Search Form */}
                <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search articles, books, journals, ISBN, DOI, or course code..."
                      className="w-full h-11 pl-10 pr-4 rounded bg-white text-slate-900 placeholder:text-slate-400 text-sm border border-transparent focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-11 px-6 rounded bg-[#c59b38] hover:bg-[#d4aa44] text-[#092114] font-bold text-sm tracking-wide transition-colors cursor-pointer shrink-0"
                  >
                    Search Catalog
                  </button>
                </form>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-emerald-100/80">
                  <button type="button" onClick={() => setActiveTab('databases')} className="hover:text-white underline underline-offset-2">
                    Browse Databases A–Z
                  </button>
                  <button type="button" onClick={() => setActiveTab('reserves')} className="hover:text-white underline underline-offset-2">
                    Course Reserves Lookup
                  </button>
                  <button type="button" onClick={() => openSsoNotice('Interlibrary Loan (ILLiad)')} className="hover:text-white underline underline-offset-2">
                    Request via Interlibrary Loan (ILLiad)
                  </button>
                  <button type="button" onClick={() => openSsoNotice('Off-Campus EZproxy')} className="hover:text-white underline underline-offset-2">
                    Off-Campus Proxy Access
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Inline SSO / System Notice */}
          {portalNotice && (
            <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5">
              <div className="bg-amber-50 border border-amber-300 rounded-md p-4 flex items-start justify-between gap-4 text-sm text-amber-950">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">{portalNotice.title}</div>
                    <p className="text-amber-900/90 mt-0.5 text-xs sm:text-sm leading-relaxed">
                      {portalNotice.body}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPortalNotice(null)}
                  className="p-1 text-amber-800 hover:text-amber-950"
                  aria-label="Dismiss notice"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Main Academic Workspace */}
          <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-7 items-start">
              {/* Left 2/3 Column */}
              <div className="space-y-6">
                {/* Search Results Panel (only when user searched non-secret term) */}
                {submittedQuery && activeTab === 'discover' && (
                  <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs">
                    <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3 mb-4">
                      <div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          OneSearch Results • Scope: {SEARCH_SCOPES.find((s) => s.id === searchScope)?.label}
                        </div>
                        <h3 className="text-base font-bold text-slate-900 mt-0.5">
                          Showing {catalogMatches.length} record{catalogMatches.length === 1 ? '' : 's'} for &ldquo;{submittedQuery}&rdquo;
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedQuery('');
                          setSearchQuery('');
                        }}
                        className="text-xs font-semibold text-[#0d3320] hover:underline"
                      >
                        Clear Search
                      </button>
                    </div>

                    {catalogMatches.length > 0 ? (
                      <div className="divide-y divide-slate-200">
                        {catalogMatches.map((rec) => (
                          <article key={rec.title} className="py-3.5 first:pt-0 last:pb-0">
                            <div className="text-xs font-semibold text-[#8f6c22] uppercase tracking-wide">
                              {rec.type} • {rec.year}
                            </div>
                            <h4 className="text-base font-bold text-[#0d3320] mt-0.5">
                              {rec.title}
                            </h4>
                            <p className="text-xs text-slate-600 mt-0.5">{rec.author}</p>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-mono text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                                {rec.location}
                              </span>
                              <span className="font-semibold text-emerald-800">{rec.status}</span>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-slate-50 border border-slate-200 rounded p-4 text-sm text-slate-700 space-y-2">
                        <p className="font-semibold text-slate-900">
                          No local catalog records matched &ldquo;{submittedQuery}&rdquo;.
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Try searching broader subject headings (e.g., <em>biology</em>, <em>algorithms</em>, <em>economics</em>, <em>chemistry</em>), verify ISBN/DOI formatting, or place an Interlibrary Loan request with partner consortium libraries.
                        </p>
                      </div>
                    )}
                  </section>
                )}

                {activeTab === 'discover' && (
                  <>
                    {/* Quick Services Grid */}
                    <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-3.5">
                        Research & Patron Services
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { icon: BookOpen, title: 'Course Reserves', sub: 'Assigned readings & texts', action: () => setActiveTab('reserves') },
                          { icon: Globe, title: 'Databases A–Z', sub: '214 licensed collections', action: () => setActiveTab('databases') },
                          { icon: FileText, title: 'Citation Guides', sub: 'APA 7, MLA 9 & Chicago', action: () => setActiveTab('guides') },
                          { icon: Users, title: 'Reserve a Study Room', sub: 'Founders 2nd–4th Floors', action: () => setActiveTab('hours') },
                          { icon: GraduationCap, title: 'Thesis & Repository', sub: 'NSU Digital Commons', action: () => openSsoNotice('NSU Digital Commons') },
                          { icon: Calendar, title: 'Research Consultations', sub: 'Meet a subject librarian', action: () => openSsoNotice('Librarian Appointment Scheduler') },
                        ].map((svc) => (
                          <button
                            key={svc.title}
                            type="button"
                            onClick={svc.action}
                            className="text-left p-3.5 rounded border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/60 hover:border-[#0d3320]/40 transition-colors flex items-start gap-3 group"
                          >
                            <svc.icon className="w-4 h-4 text-[#0d3320] shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-900 group-hover:text-[#0d3320] flex items-center gap-1">
                                <span className="truncate">{svc.title}</span>
                                <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                              </div>
                              <div className="text-xs text-slate-600 mt-0.5">{svc.sub}</div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>

                    {/* Featured Databases */}
                    <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                          Core Academic Databases
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab('databases')}
                          className="text-xs font-semibold text-[#0d3320] hover:underline"
                        >
                          View all databases →
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {DATABASES.slice(0, 6).map((db) => (
                          <button
                            key={db.name}
                            type="button"
                            onClick={() => openSsoNotice(db.name)}
                            className="text-left p-4 rounded border border-slate-200 bg-white hover:border-[#0d3320]/45 hover:shadow-xs transition-all flex flex-col justify-between gap-2"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-sm font-bold text-[#0d3320]">{db.name}</div>
                                <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                              </div>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{db.desc}</p>
                            </div>
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-slate-500">
                              <span>{db.subject}</span>
                              <span className="text-emerald-800">{db.coverage}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </section>
                  </>
                )}

                {activeTab === 'databases' && (
                  <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-[#0d3320]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
                          Databases A–Z Directory
                        </h3>
                        <p className="text-xs text-slate-600">
                          Licensed electronic resources available on campus and via NSU EZproxy.
                        </p>
                      </div>
                      <input
                        type="text"
                        value={dbFilter}
                        onChange={(e) => setDbFilter(e.target.value)}
                        placeholder="Filter by database or subject..."
                        className="px-3 py-1.5 text-sm border border-slate-300 rounded bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0d3320]/30"
                      />
                    </div>
                    <div className="divide-y divide-slate-200">
                      {filteredDatabases.map((db) => (
                        <div key={db.name} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <button
                              type="button"
                              onClick={() => openSsoNotice(db.name)}
                              className="text-sm font-bold text-[#0d3320] hover:underline inline-flex items-center gap-1.5"
                            >
                              {db.name}
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                            <p className="text-xs text-slate-600 mt-0.5">{db.desc}</p>
                            <div className="text-[11px] text-slate-500 mt-1">
                              {db.subject} • Coverage: {db.coverage}
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold px-2.5 py-1 rounded bg-emerald-50 text-emerald-900 border border-emerald-200 shrink-0 self-start sm:self-center">
                            {db.access}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {activeTab === 'reserves' && (
                  <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-[#0d3320]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
                          Spring & Winter Course Reserves
                        </h3>
                        <p className="text-xs text-slate-600">
                          Required textbooks and instructor packets held at the Founders 1st Floor Circulation Desk.
                        </p>
                      </div>
                      <input
                        type="text"
                        value={reserveFilter}
                        onChange={(e) => setReserveFilter(e.target.value)}
                        placeholder="Course code or instructor..."
                        className="px-3 py-1.5 text-sm border border-slate-300 rounded bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0d3320]/30"
                      />
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                            <th className="py-2 pr-3 font-semibold">Course</th>
                            <th className="py-2 pr-3 font-semibold">Instructor</th>
                            <th className="py-2 pr-3 font-semibold">Reserved Text & Call No.</th>
                            <th className="py-2 font-semibold">Policy</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {filteredReserves.map((row) => (
                            <tr key={row.course}>
                              <td className="py-3 pr-3 font-bold text-[#0d3320] whitespace-nowrap">{row.course}</td>
                              <td className="py-3 pr-3 text-slate-700 whitespace-nowrap">{row.instructor}</td>
                              <td className="py-3 pr-3">
                                <div className="font-semibold text-slate-900">{row.text}</div>
                                <div className="text-xs font-mono text-slate-500">{row.callNo}</div>
                              </td>
                              <td className="py-3 text-emerald-800 font-medium whitespace-nowrap">{row.loan}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {activeTab === 'guides' && (
                  <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#0d3320]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
                        Citation Styles & Subject Research Guides
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Official formatting manuals and reference management tools supported by Writing Center & Library staff.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                      {[
                        {
                          style: 'APA 7th Edition',
                          area: 'Psychology, Nursing, Education & Sciences',
                          example: 'Author, A. A. (Year). Title of work. Publisher.',
                        },
                        {
                          style: 'MLA 9th Edition',
                          area: 'English, Literature, Philosophy & Arts',
                          example: 'Author Last, First. Title of Book. Publisher, Year.',
                        },
                        {
                          style: 'Chicago 17th (Notes)',
                          area: 'History, Political Science & Fine Arts',
                          example: 'First Last, Title of Book (City: Publisher, Year), page.',
                        },
                      ].map((guide) => (
                        <div key={guide.style} className="p-4 rounded border border-slate-200 bg-slate-50 space-y-2">
                          <div className="text-sm font-bold text-[#0d3320]">{guide.style}</div>
                          <div className="text-xs font-medium text-slate-600">{guide.area}</div>
                          <div className="text-[11px] font-mono bg-white border border-slate-200 p-2 rounded text-slate-700">
                            {guide.example}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {activeTab === 'hours' && (
                  <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#0d3320]" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
                        Study Space Reservations — Founders Memorial Library
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Rooms may be reserved up to 2 hours per day by currently enrolled NSU students.
                      </p>
                    </div>
                    <div className="divide-y divide-slate-200">
                      {rooms.map((room) => (
                        <div key={room.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-bold text-slate-900">{room.name}</div>
                            <div className="text-xs text-slate-600 mt-0.5">
                              {room.capacity} • {room.equipment}
                            </div>
                          </div>
                          {room.available ? (
                            <button
                              type="button"
                              onClick={() => handleToggleRoom(room.id)}
                              className="px-3 py-1.5 rounded bg-[#0d3320] hover:bg-[#14472e] text-white text-xs font-semibold transition-colors cursor-pointer"
                            >
                              {room.heldByGuest ? 'NetID Verification Pending' : 'Request Reservation'}
                            </button>
                          ) : (
                            <span className="px-2.5 py-1 rounded bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                              Reserved until {room.until}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>

              {/* Right 1/3 Institutional Sidebar */}
              <aside className="space-y-6">
                {/* Branch Hours */}
                <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#0d3320]" />
                      Today&apos;s Hours
                    </h3>
                    <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      Winter Term
                    </span>
                  </div>
                  <ul className="divide-y divide-slate-100 text-xs">
                    {BRANCH_HOURS.map((b) => (
                      <li key={b.branch} className="py-2.5 flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-800">{b.branch}</span>
                        <span className="font-semibold text-slate-700 whitespace-nowrap">{b.hours}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Live Study Room Summary */}
                <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#0d3320]" />
                      Group Study Rooms
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('hours')}
                      className="text-xs font-semibold text-[#0d3320] hover:underline"
                    >
                      Book
                    </button>
                  </div>
                  <ul className="divide-y divide-slate-100 text-xs">
                    {rooms.map((room) => (
                      <li key={room.id} className="py-2.5 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-900">Room {room.id}</div>
                          <div className="text-[11px] text-slate-500">{room.capacity} • {room.equipment}</div>
                        </div>
                        {room.available ? (
                          <span className="text-emerald-800 font-semibold whitespace-nowrap">Available</span>
                        ) : (
                          <span className="text-amber-700 font-semibold whitespace-nowrap">Until {room.until}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Campus Library Notices */}
                <section className="bg-white border border-slate-200 rounded-md p-5 shadow-xs space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                    Library Notices & Workshops
                  </h3>
                  <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
                    <div className="p-3 rounded bg-slate-50 border border-slate-200">
                      <div className="font-bold text-slate-900">Zotero & Citation Management Drop-In</div>
                      <p className="mt-0.5">Tuesdays & Thursdays, 2:00 PM – 4:00 PM in Commons Seminar Room 108.</p>
                    </div>
                    <p>
                      <strong className="text-slate-800">Interlibrary Loan (ILLiad):</strong> Requests submitted after Friday at 4:00 PM are routed Monday morning.
                    </p>
                    <p>
                      <strong className="text-slate-800">2nd Floor Print Kiosks:</strong> PawPrint wireless stations B & C are undergoing scheduled firmware calibration.
                    </p>
                  </div>
                </section>
              </aside>
            </div>
          </main>

          {/* Official Institutional University Footer */}
          <footer className="bg-[#0a2618] text-slate-300 border-t-4 border-[#b58d35] mt-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
              <div className="space-y-2.5">
                <div className="text-sm font-bold text-white" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
                  Northbridge State University
                </div>
                <p className="text-slate-300/80 leading-relaxed">
                  Founders Memorial Library<br />
                  800 College Avenue<br />
                  Northbridge, VT 05658
                </p>
                <div className="flex items-center gap-1.5 text-emerald-200/90">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Campus Map • Building 14</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-200/90">
                  <Mail className="w-3.5 h-3.5" />
                  <span>library@northbridge.edu</span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-white uppercase tracking-wider text-[11px]">Research Resources</div>
                <ul className="space-y-1.5 text-slate-300/85">
                  <li><button type="button" onClick={() => setActiveTab('databases')} className="hover:text-white">Databases A–Z</button></li>
                  <li><button type="button" onClick={() => setActiveTab('reserves')} className="hover:text-white">Course Reserves</button></li>
                  <li><button type="button" onClick={() => setActiveTab('guides')} className="hover:text-white">Citation & Style Manuals</button></li>
                  <li><button type="button" onClick={() => openSsoNotice('Special Collections & Archives')} className="hover:text-white">Special Collections</button></li>
                </ul>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-white uppercase tracking-wider text-[11px]">Patron Services</div>
                <ul className="space-y-1.5 text-slate-300/85">
                  <li><button type="button" onClick={() => setActiveTab('hours')} className="hover:text-white">Reserve a Study Room</button></li>
                  <li><button type="button" onClick={() => openSsoNotice('Interlibrary Loan (ILLiad)')} className="hover:text-white">Interlibrary Loan (ILLiad)</button></li>
                  <li><button type="button" onClick={() => openSsoNotice('Course Syllabus Support')} className="hover:text-white">Faculty Reserves Request</button></li>
                  <li><button type="button" onClick={() => openSsoNotice('Accessibility Services')} className="hover:text-white">Accessibility & Assistive Tech</button></li>
                </ul>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-white uppercase tracking-wider text-[11px]">Accreditation & Policies</div>
                <p className="text-slate-300/80 leading-relaxed">
                  Member of the Association of College &amp; Research Libraries (ACRL) and Federal Depository Library Program.
                </p>
                <div className="pt-1 flex flex-wrap gap-x-3 gap-y-1 text-emerald-200/80">
                  <span>Privacy Policy</span>
                  <span>FERPA</span>
                  <span>Title IX</span>
                </div>
              </div>
            </div>

            <div className="border-t border-emerald-900/70 bg-[#071d12]">
              <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                <div>
                  <span>© </span>
                  <span
                    onClick={(e) => {
                      if (e.detail === 3) setUnlocked(true);
                    }}
                    style={{ cursor: 'default', userSelect: 'none' }}
                  >
                    2026
                  </span>
                  <span> Northbridge State University Libraries. All rights reserved.</span>
                </div>
                <div>Equal Opportunity / Affirmative Action Institution</div>
              </div>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
