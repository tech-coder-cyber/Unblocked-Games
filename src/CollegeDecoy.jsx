import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Lock,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import { isDesktopAppMode } from './utils/desktopApp.js';
import foundersHeroImg from './assets/images/founders_library_hero_1797714933899.jpg';
import readingRoomImg from './assets/images/library_reading_room_1797714933666.jpg';
import archivesExhibitImg from './assets/images/archives_exhibit_1797714934571.jpg';

const UNIVERSITY_FAVICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Cpath d='M8 8h48v24c0 15-10 23-24 28C18 55 8 47 8 32V8z' fill='%230d3320' stroke='%23c59b38' stroke-width='4'/%3E%3Cpath d='M20 20c5 0 9 2 12 5 3-3 7-5 12-5v18c-5 0-9 2-12 5-3-3-7-5-12-5V20z' fill='%23ffffff'/%3E%3C/svg%3E";

const SERIF_FONT = { fontFamily: '"Source Serif 4", Georgia, "Times New Roman", serif' };

const NAV_TABS = [
  { id: 'discover', label: 'Discover' },
  { id: 'databases', label: 'Databases A–Z' },
  { id: 'reserves', label: 'Course Reserves' },
  { id: 'guides', label: 'Research Guides' },
  { id: 'hours', label: 'Hours & Spaces' },
];

const SEARCH_SCOPES = [
  { id: 'all', label: 'Everything' },
  { id: 'articles', label: 'Articles' },
  { id: 'books', label: 'Books & Media' },
  { id: 'reserves', label: 'Course Reserves' },
  { id: 'archives', label: 'Archives' },
];

const DATABASES = [
  {
    name: 'ACM Digital Library',
    subject: 'Computer Science',
    coverage: '1954–present',
    access: 'Full Text · Campus & EZproxy',
    desc: 'Association for Computing Machinery journals, SIG conference proceedings, and computing magazines.',
  },
  {
    name: 'EBSCO Academic Search Complete',
    subject: 'General Reference',
    coverage: '1965–present',
    access: 'Full Text · 8,500+ Journals',
    desc: 'Multidisciplinary discovery database spanning STEM, education, nursing, and communications.',
  },
  {
    name: 'ERIC (Education Resources Information Center)',
    subject: 'Education',
    coverage: '1966–present',
    access: 'Open & Institutional Access',
    desc: 'Indexed education journals, policy briefs, curriculum studies, and conference papers.',
  },
  {
    name: 'HeinOnline Academic Core',
    subject: 'Law & Policy',
    coverage: '1754–present',
    access: 'Full Text PDF · Campus & EZproxy',
    desc: 'Historical statutory collections, law reviews, Supreme Court libraries, and treaties.',
  },
  {
    name: 'IEEE Xplore Digital Library',
    subject: 'Computer Science',
    coverage: '1988–present',
    access: 'Full Text · Peer-Reviewed',
    desc: 'Technical journals, electrical engineering conference proceedings, and active IEEE standards.',
  },
  {
    name: 'JSTOR Archival Journals',
    subject: 'Humanities',
    coverage: '1870–present',
    access: 'Full Text · Campus & EZproxy',
    desc: 'Peer-reviewed archival collections across history, literature, economics, and political science.',
  },
  {
    name: 'LexisNexis Uni',
    subject: 'Law & Policy',
    coverage: '1980–present',
    access: 'Legal & News Archive',
    desc: 'Federal and state case law, statutory codes, legislative histories, and major wire newspapers.',
  },
  {
    name: 'MLA International Bibliography',
    subject: 'Humanities',
    coverage: '1926–present',
    access: 'Full Text Links · Peer-Reviewed',
    desc: 'Modern Language Association index covering literature, linguistics, folklore, and film.',
  },
  {
    name: 'ProQuest Dissertations & Theses Global',
    subject: 'General Reference',
    coverage: '1938–present',
    access: 'Full Text PDF',
    desc: 'Repository of graduate theses, doctoral dissertations, and committee abstracts worldwide.',
  },
  {
    name: 'PubMed Central (PMC)',
    subject: 'Health & Sciences',
    coverage: '1950–present',
    access: 'Open & Institutional Access',
    desc: 'Clinical studies, molecular biology manuscripts, epidemiology reports, and health periodicals.',
  },
  {
    name: 'ScienceDirect Freedom Collection',
    subject: 'Health & Sciences',
    coverage: '1995–present',
    access: 'Full Text · Peer-Reviewed',
    desc: 'Elsevier scientific, technical, and medical journals across physics, chemistry, and biology.',
  },
  {
    name: 'Scopus Citation Database',
    subject: 'General Reference',
    coverage: '1970–present',
    access: 'Citation Index · Abstracting',
    desc: 'Curated abstract and citation database with author profiles and journal metric tracking.',
  },
  {
    name: 'SpringerLink Journals & eBooks',
    subject: 'Health & Sciences',
    coverage: '1997–present',
    access: 'Full Text · Campus & EZproxy',
    desc: 'STEM monographs, laboratory protocols, lecture notes in computer science, and journals.',
  },
  {
    name: 'Web of Science Core Collection',
    subject: 'General Reference',
    coverage: '1975–present',
    access: 'Citation Index · Impact Metrics',
    desc: 'Cross-disciplinary citation network covering Science, Social Sciences, and Arts & Humanities.',
  },
];

const SAMPLE_CATALOG = [
  {
    id: 'cat-1',
    title: 'Introduction to Algorithms (4th ed.)',
    author: 'Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C.',
    publisher: 'MIT Press',
    year: '2022',
    scope: 'books',
    type: 'Book · MIT Press',
    location: 'Founders Main Stacks',
    callNo: 'QA76.6 .C662 2022',
    isbn: '978-0-262-04630-5',
    status: 'Available (3 of 4 copies)',
  },
  {
    id: 'cat-2',
    title: 'Campbell Biology (12th ed.)',
    author: 'Urry, L. A., Cain, M. L., Wasserman, S. A., & Minorsky, P. V.',
    publisher: 'Pearson',
    year: '2021',
    scope: 'reserves',
    type: 'Course Reserve · Pearson',
    location: 'Circulation Desk Reserve',
    callNo: 'QH308.2 .C34 2021',
    isbn: '978-0-13-518874-3',
    status: '2-Hour Library Use Only',
  },
  {
    id: 'cat-3',
    title: 'Principles of Macroeconomics (10th ed.)',
    author: 'Mankiw, N. G.',
    publisher: 'Cengage Learning',
    year: '2023',
    scope: 'reserves',
    type: 'Book & eBook',
    location: 'Founders 3rd Floor',
    callNo: 'HB172.5 .M36 2023',
    isbn: '978-0-357-72296-1',
    status: 'Online Full Text Available',
  },
  {
    id: 'cat-4',
    title: 'Organic Chemistry: Structure, Mechanism, and Synthesis',
    author: 'Clayden, J., Greeves, N., & Warren, S.',
    publisher: 'Oxford University Press',
    year: '2020',
    scope: 'books',
    type: 'Book · Oxford Univ. Press',
    location: 'Science Annex Stacks',
    callNo: 'QD251.3 .C53 2020',
    isbn: '978-0-19-927029-3',
    status: 'Available (2 copies)',
  },
  {
    id: 'cat-5',
    title: 'Global Climate Systems and Atmospheric Modeling Since 1990',
    author: 'Patel, R., & Lindholm, E.',
    publisher: 'Journal of Applied Environmental Research, 44(3), 214–249',
    year: '2024',
    scope: 'articles',
    type: 'Peer-Reviewed Article',
    location: 'ScienceDirect Holdings',
    callNo: 'DOI: 10.1016/j.jaer.2024.03.014',
    isbn: 'ISSN 1942-8812',
    status: 'Full Text PDF',
  },
  {
    id: 'cat-6',
    title: 'Constitutional History and Civic Institutions in Modern America',
    author: 'Hargrove, E. M.',
    publisher: 'University of Vermont Press',
    year: '2021',
    scope: 'books',
    type: 'Monograph',
    location: 'Founders 4th Floor',
    callNo: 'JK31 .H37 2021',
    isbn: '978-1-684-58012-4',
    status: 'Available',
  },
  {
    id: 'cat-7',
    title: 'Botanica Exotica: New England Alpine Specimens (Facsimile Folio)',
    author: 'Alden, W. H.',
    publisher: 'Burlington Press Archives',
    year: '1748',
    scope: 'archives',
    type: 'Rare Book · Special Collections',
    location: 'Special Collections Reading Room',
    callNo: 'QK98 .A42 1748 FOLIO',
    isbn: 'MS-SC-0148',
    status: 'By Appointment Only',
  },
  {
    id: 'cat-8',
    title: 'Statistical Inference in High-Dimensional Linear Models',
    author: 'Zhang, K., & Okafor, B.',
    publisher: 'Annals of Computational Statistics, 19(2), 88–121',
    year: '2025',
    scope: 'articles',
    type: 'Peer-Reviewed Article',
    location: 'Web of Science Digital',
    callNo: 'DOI: 10.1214/25-AOS192',
    isbn: 'ISSN 2160-441X',
    status: 'Full Text PDF',
  },
  {
    id: 'cat-9',
    title: 'Foundations of Modern Psychology: Cognition & Development',
    author: 'Bernstein, D. A., & Morales, S.',
    publisher: 'W. W. Norton',
    year: '2023',
    scope: 'reserves',
    type: 'Course Reserve',
    location: 'Circulation Desk Reserve',
    callNo: 'BF121 .B47 2023',
    isbn: '978-0-393-89122-5',
    status: 'Available (4 copies)',
  },
  {
    id: 'cat-10',
    title: 'Early Colonial Town Charters of Northern Vermont, 1761–1791',
    author: 'Northbridge Historical Commission',
    publisher: 'NSU Archival Series, Vol. IV',
    year: '1986',
    scope: 'archives',
    type: 'Archival Collection',
    location: 'Archives Vault Box 12',
    callNo: 'F52 .N67 1986',
    isbn: 'ARCH-VT-004',
    status: 'Digitized Finding Aid',
  },
  {
    id: 'cat-11',
    title: 'Linear Algebra Done Right (4th ed.)',
    author: 'Axler, S.',
    publisher: 'Springer',
    year: '2024',
    scope: 'books',
    type: 'Book & Open eBook',
    location: 'Science Annex Stacks',
    callNo: 'QA184.2 .A95 2024',
    isbn: '978-3-031-41025-3',
    status: 'Open Access PDF + Print',
  },
  {
    id: 'cat-12',
    title: 'Urban Transit Decarbonization in Cold-Climate Municipalities',
    author: 'Kowalski, M., & Bennett, L.',
    publisher: 'Transportation Policy Review, 31(1), 45–67',
    year: '2025',
    scope: 'articles',
    type: 'Peer-Reviewed Article',
    location: 'EBSCO Academic Search',
    callNo: 'DOI: 10.1080/01441647.2025.0045',
    isbn: 'ISSN 0967-070X',
    status: 'Full Text PDF',
  },
];

const COURSE_RESERVES = [
  {
    term: 'Winter 2026',
    course: 'CSCI 201',
    title: 'Data Structures & Algorithm Analysis',
    instructor: 'Prof. D. Takahashi',
    text: 'Introduction to Algorithms (4th ed.)',
    callNo: 'QA76.6 .C662',
    loan: '2-Hour Desk Loan',
    copies: '3 / 4 available',
  },
  {
    term: 'Winter 2026',
    course: 'BIOL 114',
    title: 'Cellular & Molecular Foundations',
    instructor: 'Dr. R. Subramanian',
    text: 'Campbell Biology (12th ed.)',
    callNo: 'QH308.2 .C34',
    loan: '2-Hour Desk Loan',
    copies: '1 / 3 available',
  },
  {
    term: 'Winter 2026',
    course: 'ECON 102',
    title: 'Macroeconomic Analysis',
    instructor: 'Prof. M. Lindqvist',
    text: 'Principles of Macroeconomics',
    callNo: 'HB172.5 .M36',
    loan: 'eBook + Print Reserve',
    copies: 'Unlimited eBook',
  },
  {
    term: 'Winter 2026',
    course: 'HIST 305',
    title: 'Constitutional Foundations Seminar',
    instructor: 'Dr. H. Carmichael',
    text: 'Constitutional History & Civic Institutions',
    callNo: 'JK31 .H37',
    loan: '24-Hour Reserve',
    copies: '2 / 2 available',
  },
  {
    term: 'Winter 2026',
    course: 'CHEM 221',
    title: 'Organic Synthesis I',
    instructor: 'Dr. L. Castellano',
    text: 'Organic Chemistry (Clayden et al.)',
    callNo: 'QD251.3 .C53',
    loan: '2-Hour Desk Loan',
    copies: '2 / 2 available',
  },
  {
    term: 'Winter 2026',
    course: 'MATH 242',
    title: 'Linear Algebra',
    instructor: 'Dr. S. Al-Mansoor',
    text: 'Linear Algebra Done Right (4th ed.)',
    callNo: 'QA184.2 .A95',
    loan: 'Open eBook + Desk Copy',
    copies: 'Unlimited eBook',
  },
  {
    term: 'Fall 2025',
    course: 'PSYC 101',
    title: 'Introduction to Psychology',
    instructor: 'Prof. C. Morales',
    text: 'Foundations of Modern Psychology',
    callNo: 'BF121 .B47',
    loan: '2-Hour Desk Loan',
    copies: '4 / 4 available',
  },
  {
    term: 'Fall 2025',
    course: 'ENVS 210',
    title: 'Climate Policy & Modeling',
    instructor: 'Dr. E. Lindholm',
    text: 'Global Climate Systems Packet',
    callNo: 'QC981 .P38',
    loan: 'Canvas PDF Reserve',
    copies: 'Online Access',
  },
];

const INITIAL_ROOMS = [
  { id: '204B', name: 'Room 204B — North Quiet Wing', floor: '2nd Floor', capacity: '4 seats', equipment: 'Power outlets, task lamps', available: true },
  { id: '310A', name: 'Room 310A — Digital Media Lab', floor: '3rd Floor', capacity: '6 seats', equipment: 'Dual 4K display, webcam', available: false, until: '2:00 PM' },
  { id: '312C', name: 'Room 312C — Collaborative Suite', floor: '3rd Floor', capacity: '6 seats', equipment: 'Glass whiteboard, HDMI', available: true },
  { id: '408D', name: 'Room 408D — Graduate Seminar Room', floor: '4th Floor', capacity: '10 seats', equipment: 'Conference screen, Zoom room', available: true },
  { id: '412A', name: 'Room 412A — Thesis Writing Carrel', floor: '4th Floor', capacity: '2 seats', equipment: 'Silent zone, Ethernet jack', available: true },
];

const TIME_SLOTS = ['1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];

const WEEKLY_HOURS = [
  { branch: 'Founders Memorial Library', monThu: '7:30 AM – 11:00 PM', fri: '7:30 AM – 8:00 PM', sat: '10:00 AM – 6:00 PM', sun: '11:00 AM – 11:00 PM' },
  { branch: 'Science & Engineering Annex', monThu: '8:00 AM – 10:00 PM', fri: '8:00 AM – 6:00 PM', sat: '11:00 AM – 5:00 PM', sun: '12:00 PM – 9:00 PM' },
  { branch: 'Special Collections & Archives', monThu: '9:00 AM – 5:00 PM', fri: '9:00 AM – 4:00 PM', sat: 'By Appointment', sun: 'Closed' },
  { branch: '24/7 Learning Commons (NSU ID)', monThu: 'Open 24 Hours', fri: 'Open 24 Hours', sat: 'Open 24 Hours', sun: 'Open 24 Hours' },
];

const LIBRARIANS = [
  { name: 'Dr. Margaret Ellis', dept: 'History, Political Science & Archives', email: 'm.ellis@northbridge.edu', office: 'Founders 214', hours: 'Tue & Thu, 1–4 PM' },
  { name: 'Kenji Watanabe, MLIS', dept: 'Computer Science, Math & Engineering', email: 'k.watanabe@northbridge.edu', office: 'Science Annex 108', hours: 'Mon & Wed, 10 AM–1 PM' },
  { name: 'Hannah Osei, MLS', dept: 'Biology, Chemistry & Nursing', email: 'h.osei@northbridge.edu', office: 'Founders 220', hours: 'Wed & Fri, 1–4 PM' },
];

const EXHIBITIONS = [
  {
    id: 'botanical',
    kicker: 'Special Collections · Through May 15',
    title: 'Flora of the Green Mountains: Rare Plates & Herbals',
    summary: 'Eighteenth- and nineteenth-century botanical folios, field notebooks, and copperplate engravings drawn from the Alden Collection.',
    image: archivesExhibitImg,
    alt: 'Rare botanical illustration folios and antique leather-bound books inside a university library glass display case',
    details: 'Located in the Founders Memorial Library Special Collections Gallery (2nd Floor East). Open Monday through Friday, 9:00 AM – 5:00 PM. Free admission with no appointment required for gallery viewing; researchers wishing to consult original manuscripts should schedule via NSU SSO.',
  },
  {
    id: 'reading-room',
    kicker: 'Spaces & Study · Winter Term 2026',
    title: 'Extended Reading Room Hours for Midterms & Finals',
    summary: 'The Main Oak Reading Room and adjacent quiet study bays offer extended lighting, reserved carrels, and reference desk support.',
    image: readingRoomImg,
    alt: 'Historic university library main reading room with long oak study tables, green glass banker lamps, and students reading quietly',
    details: 'Beginning two weeks prior to midterm and final examination periods, Founders Memorial Library remains open until 1:00 AM Sunday through Thursday. Complimentary earplugs and laptop chargers are available at the 1st Floor Circulation Desk with a valid Northbridge ID.',
  },
];

function formatCitation(item, style) {
  const author = item.author || 'Author, A. A.';
  const year = item.year || '2026';
  const title = item.title || 'Untitled work';
  const publisher = item.publisher || 'University Press';
  if (style === 'MLA') {
    return `${author} ${title}. ${publisher}, ${year}.`;
  }
  if (style === 'Chicago') {
    return `${author} ${title}. ${publisher}, ${year}.`;
  }
  return `${author} (${year}). ${title}. ${publisher}.`;
}

export default function CollegeDecoy({ children }) {
  const [desktopMode] = useState(() => isDesktopAppMode());
  const [unlocked, setUnlocked] = useState(() => isDesktopAppMode());
  const [activeTab, setActiveTab] = useState('discover');
  const [searchScope, setSearchScope] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [dbFilter, setDbFilter] = useState('');
  const [dbLetter, setDbLetter] = useState('All');
  const [dbSubject, setDbSubject] = useState('All');
  const [reserveTerm, setReserveTerm] = useState('Winter 2026');
  const [reserveFilter, setReserveFilter] = useState('');
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [selectedSlot, setSelectedSlot] = useState('2:00 PM');
  const [savedIds, setSavedIds] = useState([]);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false);

  const [ssoModal, setSsoModal] = useState(null); // { serviceName: string }
  const [ssoNetId, setSsoNetId] = useState('');
  const [ssoPassword, setSsoPassword] = useState('');
  const [ssoError, setSsoError] = useState('');

  const [citeItem, setCiteItem] = useState(null);
  const [citeStyle, setCiteStyle] = useState('APA');
  const [copiedKey, setCopiedKey] = useState('');

  const [activeExhibit, setActiveExhibit] = useState(null);
  const [reserveDetail, setReserveDetail] = useState(null);

  const [builderStyle, setBuilderStyle] = useState('APA');
  const [builderAuthor, setBuilderAuthor] = useState('Hargrove, E. M.');
  const [builderYear, setBuilderYear] = useState('2021');
  const [builderTitle, setBuilderTitle] = useState('Constitutional History and Civic Institutions');
  const [builderPublisher, setBuilderPublisher] = useState('University of Vermont Press');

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
      if (e.key === 'Escape') {
        if (ssoModal || citeItem || activeExhibit || reserveDetail || savedDrawerOpen) {
          setSsoModal(null);
          setCiteItem(null);
          setActiveExhibit(null);
          setReserveDetail(null);
          setSavedDrawerOpen(false);
          return;
        }
        if (unlocked && !desktopMode) {
          setUnlocked(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [unlocked, desktopMode, ssoModal, citeItem, activeExhibit, reserveDetail, savedDrawerOpen]);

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
    return SAMPLE_CATALOG.filter((item) => {
      if (searchScope !== 'all' && item.scope !== searchScope) return false;
      return (
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.type.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.callNo.toLowerCase().includes(q) ||
        item.isbn.toLowerCase().includes(q)
      );
    });
  }, [submittedQuery, searchScope]);

  const dbSubjects = useMemo(
    () => ['All', ...Array.from(new Set(DATABASES.map((d) => d.subject))).sort()],
    []
  );

  const dbLetters = useMemo(
    () => ['All', ...Array.from(new Set(DATABASES.map((d) => d.name[0].toUpperCase()))).sort()],
    []
  );

  const filteredDatabases = useMemo(() => {
    const q = dbFilter.trim().toLowerCase();
    return DATABASES.filter((db) => {
      if (dbLetter !== 'All' && !db.name.toUpperCase().startsWith(dbLetter)) return false;
      if (dbSubject !== 'All' && db.subject !== dbSubject) return false;
      if (!q) return true;
      return (
        db.name.toLowerCase().includes(q) ||
        db.subject.toLowerCase().includes(q) ||
        db.desc.toLowerCase().includes(q)
      );
    });
  }, [dbFilter, dbLetter, dbSubject]);

  const filteredReserves = useMemo(() => {
    const q = reserveFilter.trim().toLowerCase();
    return COURSE_RESERVES.filter((item) => {
      if (item.term !== reserveTerm) return false;
      if (!q) return true;
      return (
        item.course.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.instructor.toLowerCase().includes(q) ||
        item.text.toLowerCase().includes(q) ||
        item.callNo.toLowerCase().includes(q)
      );
    });
  }, [reserveTerm, reserveFilter]);

  const savedItems = useMemo(
    () => SAMPLE_CATALOG.filter((item) => savedIds.includes(item.id)),
    [savedIds]
  );

  const toggleSaveItem = (id) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const openSsoModal = (serviceName) => {
    setSsoError('');
    setSsoPassword('');
    setSsoModal({ serviceName });
  };

  const handleSsoSubmit = (e) => {
    e.preventDefault();
    if (!ssoNetId.trim() || !ssoPassword.trim()) {
      setSsoError('Enter both your Northbridge NetID and password to continue.');
      return;
    }
    setSsoError(
      'Unable to authenticate with Northbridge Shibboleth SSO. Verify your NetID and password, or contact the IT Service Desk at (802) 555-0140.'
    );
  };

  const handleCopyText = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard errors in restricted frames
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const handleRequestRoom = (roomId) => {
    setRooms((prev) =>
      prev.map((r) => (r.id === roomId ? { ...r, heldSlot: selectedSlot } : r))
    );
    openSsoModal(`Room ${roomId} Reservation (${selectedSlot})`);
  };

  const builderCitation = formatCitation(
    {
      author: builderAuthor,
      year: builderYear,
      title: builderTitle,
      publisher: builderPublisher,
    },
    builderStyle
  );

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
          className="min-h-screen bg-[#faf8f4] text-[#1c231f] font-sans antialiased flex flex-col"
        >
          {/* Institutional Utility Strip */}
          <div className="bg-[#0d2619] text-[#dce7e0] text-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <span className="font-medium tracking-wide text-white whitespace-nowrap truncate">
                  Northbridge State University
                </span>
                <span className="hidden md:inline text-white/25" aria-hidden="true">·</span>
                <div className="hidden md:flex items-center gap-4 text-[#cfe0d5]">
                  <button type="button" onClick={() => openSsoModal('University Portal')} className="hover:text-white transition-colors whitespace-nowrap cursor-pointer">
                    northbridge.edu
                  </button>
                  <button type="button" onClick={() => openSsoModal('Canvas LMS')} className="hover:text-white transition-colors whitespace-nowrap cursor-pointer">
                    Canvas
                  </button>
                  <button type="button" onClick={() => openSsoModal('Campus Directory')} className="hover:text-white transition-colors whitespace-nowrap cursor-pointer">
                    Directory
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-4 shrink-0">
                <span className="hidden sm:inline text-[#cfe0d5] whitespace-nowrap">
                  Founders Library · Open until 11:00 PM
                </span>
                <button
                  type="button"
                  onClick={() => setSavedDrawerOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[#f2dfb0] hover:text-white font-medium whitespace-nowrap cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="tabular-nums">Saved ({savedIds.length})</span>
                </button>
              </div>
            </div>
          </div>

          {/* Clean 3-Zone Top Navigation Bar */}
          <header className="bg-white/95 backdrop-blur-sm border-b border-[#e3ded3] sticky top-0 z-30">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
              <button
                type="button"
                onClick={() => setActiveTab('discover')}
                className="flex items-center gap-3 shrink-0 cursor-pointer text-left"
              >
                <svg viewBox="0 0 64 64" className="w-9 h-9 shrink-0" aria-hidden="true">
                  <path
                    d="M8 6h48v25c0 16.5-10.5 25-24 30C18.5 56 8 47.5 8 31V6z"
                    fill="#0f2f1f"
                    stroke="#a48134"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M20 19c4.5 0 8.5 1.8 12 4.8 3.5-3 7.5-4.8 12-4.8v19c-4.5 0-8.5 1.8-12 4.8-3.5-3-7.5-4.8-12-4.8V19z"
                    fill="#ffffff"
                  />
                  <line x1="32" y1="23.8" x2="32" y2="42.8" stroke="#0f2f1f" strokeWidth="2" />
                </svg>
                <span
                  className="text-lg sm:text-xl font-semibold text-[#0f2f1f] tracking-tight whitespace-nowrap"
                  style={SERIF_FONT}
                >
                  University Libraries
                </span>
              </button>

              <nav aria-label="Library navigation" className="hidden lg:flex items-center gap-7">
                {NAV_TABS.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-1.5 text-sm font-medium whitespace-nowrap shrink-0 border-b transition-colors cursor-pointer ${
                        active
                          ? 'border-[#0f2f1f] text-[#0f2f1f]'
                          : 'border-transparent text-[#4b5650] hover:text-[#0f2f1f] hover:border-[#c9c1b2]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={() => openSsoModal('My Library Account')}
                className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-md bg-[#0f2f1f] hover:bg-[#16422c] text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-[#d9b86c]" aria-hidden="true" />
                <span>My Account</span>
              </button>
            </div>

            {/* Mobile horizontal nav rail */}
            <nav
              aria-label="Mobile library navigation"
              className="lg:hidden flex items-center gap-5 px-4 overflow-x-auto no-scrollbar border-t border-[#ece7dc]"
            >
              {NAV_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#0f2f1f] text-[#0f2f1f]'
                        : 'border-transparent text-[#55615a]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </header>

          {/* Editorial Photography Hero with OneSearch */}
          <section className="relative bg-[#0e291c] text-white overflow-hidden">
            <img
              src={foundersHeroImg}
              alt="Founders Memorial Library exterior at Northbridge State University in late autumn afternoon sunlight"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#091c12]/92 via-[#0c2619]/80 to-[#0c2619]/48"
              aria-hidden="true"
            />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
              <div className="max-w-3xl">
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#e6cf99] mb-2">
                  Founders Memorial Library · Est. 1894
                </p>
                <h1
                  className="text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight text-white leading-[1.12] [text-wrap:balance]"
                  style={SERIF_FONT}
                >
                  OneSearch Discovery
                </h1>
                <p className="mt-2.5 text-sm sm:text-base text-[#e3ece6] max-w-2xl leading-relaxed">
                  Search peer-reviewed articles, print holdings, course reserves, and Vermont archival collections across all campus libraries.
                </p>

                {/* Scope selector buttons */}
                <div
                  role="tablist"
                  aria-label="Search scope"
                  className="mt-6 flex flex-wrap gap-1.5"
                >
                  {SEARCH_SCOPES.map((scope) => {
                    const selected = searchScope === scope.id;
                    return (
                      <button
                        key={scope.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setSearchScope(scope.id)}
                        className={`px-3 py-1.5 min-h-[34px] rounded text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          selected
                            ? 'bg-[#faf8f4] text-[#0f2f1f]'
                            : 'bg-white/12 text-white hover:bg-white/22'
                        }`}
                      >
                        {scope.label}
                      </button>
                    );
                  })}
                </div>

                {/* Search Input */}
                <form onSubmit={handleSearch} className="mt-3 flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#637068] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search articles, books, ISBN, DOI, or course code..."
                      aria-label="Search OneSearch catalog"
                      className="w-full h-12 pl-10 pr-4 rounded-md bg-white text-[#1b221e] placeholder:text-[#6f7b74] text-sm focus:outline-none focus:ring-2 focus:ring-[#d4b05c]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-12 px-7 rounded-md bg-[#c2993d] hover:bg-[#d1a84b] text-[#0a1f14] font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Search Catalog
                  </button>
                </form>

                {/* Quiet text links */}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#dae6df]">
                  <button type="button" onClick={() => setActiveTab('databases')} className="hover:text-white underline underline-offset-4 decoration-white/40 cursor-pointer">
                    Databases A–Z
                  </button>
                  <button type="button" onClick={() => setActiveTab('reserves')} className="hover:text-white underline underline-offset-4 decoration-white/40 cursor-pointer">
                    Course Reserves
                  </button>
                  <button type="button" onClick={() => openSsoModal('Interlibrary Loan (ILLiad)')} className="hover:text-white underline underline-offset-4 decoration-white/40 cursor-pointer">
                    Interlibrary Loan
                  </button>
                  <button type="button" onClick={() => setActiveTab('guides')} className="hover:text-white underline underline-offset-4 decoration-white/40 cursor-pointer">
                    Citation Builder
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Operational Utility Ribbon */}
          <div className="bg-white border-b border-[#e3ded3]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-[#3b4640]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span><strong className="font-semibold text-[#0f2f1f]">Hours today:</strong> 7:30 AM – 11:00 PM</span>
                <span className="text-[#c9c1b2]" aria-hidden="true">·</span>
                <span><strong className="font-semibold text-[#0f2f1f]">Reference Desk:</strong> <span className="tabular-nums">(802) 555-0194</span></span>
                <span className="hidden md:inline text-[#c9c1b2]" aria-hidden="true">·</span>
                <span className="hidden md:inline"><strong className="font-semibold text-[#0f2f1f]">2nd Fl. Printers:</strong> Station A active; B &amp; C in maintenance</span>
              </div>
              <button
                type="button"
                onClick={() => openSsoModal('Off-Campus EZproxy')}
                className="font-medium text-[#0f2f1f] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                Off-Campus EZproxy Access
              </button>
            </div>
          </div>

          {/* Main Editorial Workspace */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)] gap-10 items-start">
              {/* Primary Content Column */}
              <div className="space-y-10">
                {/* OneSearch Results Panel */}
                {submittedQuery && activeTab === 'discover' && (
                  <section className="bg-white border border-[#e3ded3] rounded-md p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#ece7dc]">
                      <div>
                        <p className="text-xs text-[#647069]">
                          OneSearch · Scope: {SEARCH_SCOPES.find((s) => s.id === searchScope)?.label}
                        </p>
                        <h2 className="text-lg font-semibold text-[#0f2f1f] mt-0.5" style={SERIF_FONT}>
                          <span className="tabular-nums">{catalogMatches.length}</span> record{catalogMatches.length === 1 ? '' : 's'} for &ldquo;{submittedQuery}&rdquo;
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedQuery('');
                          setSearchQuery('');
                        }}
                        className="text-xs font-medium text-[#0f2f1f] hover:underline underline-offset-4 cursor-pointer"
                      >
                        Clear search
                      </button>
                    </div>

                    {catalogMatches.length > 0 ? (
                      <div className="divide-y divide-[#ece7dc]">
                        {catalogMatches.map((rec) => {
                          const isSaved = savedIds.includes(rec.id);
                          return (
                            <article key={rec.id} className="py-5 first:pt-4 last:pb-0">
                              <p className="text-xs text-[#7c6122]">
                                {rec.type} · {rec.year} · {rec.isbn}
                              </p>
                              <h3 className="text-lg font-semibold text-[#0f2f1f] mt-1" style={SERIF_FONT}>
                                {rec.title}
                              </h3>
                              <p className="text-xs text-[#4b5650] mt-1">{rec.author}</p>
                              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                                <div className="text-[#3e4a43]">
                                  <span>{rec.location}</span>
                                  <span className="mx-2 text-[#c9c1b2]" aria-hidden="true">·</span>
                                  <span className="font-mono tabular-nums">{rec.callNo}</span>
                                  <span className="mx-2 text-[#c9c1b2]" aria-hidden="true">·</span>
                                  <span className="font-medium text-[#1b5737]">{rec.status}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setCiteItem(rec);
                                      setCiteStyle('APA');
                                    }}
                                    className="font-medium text-[#0f2f1f] hover:underline underline-offset-4 cursor-pointer"
                                  >
                                    Cite
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => toggleSaveItem(rec.id)}
                                    className="font-medium text-[#0f2f1f] hover:underline underline-offset-4 cursor-pointer"
                                  >
                                    {isSaved ? 'Saved' : 'Save'}
                                  </button>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="pt-5 text-sm text-[#3c4741] space-y-2">
                        <p className="font-medium text-[#1c231f]">
                          No local holdings matched &ldquo;{submittedQuery}&rdquo;.
                        </p>
                        <p className="text-xs text-[#5d6962] leading-relaxed max-w-xl">
                          Try broader subject keywords (such as <em>algorithms</em>, <em>biology</em>, <em>climate</em>, <em>psychology</em>, or <em>Vermont</em>), or place an Interlibrary Loan request for partner consortium delivery.
                        </p>
                      </div>
                    )}
                  </section>
                )}

                {activeTab === 'discover' && (
                  <>
                    {/* Featured Exhibitions & Collections (Real Photography) */}
                    <section>
                      <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#d9d3c7]">
                        <h2 className="text-xl font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                          Exhibitions &amp; Current Notices
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('hours')}
                          className="text-xs font-medium text-[#0f2f1f] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                        >
                          All hours &amp; spaces
                        </button>
                      </div>

                      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-7">
                        {EXHIBITIONS.map((ex) => (
                          <article key={ex.id} className="group flex flex-col">
                            <button
                              type="button"
                              onClick={() => setActiveExhibit(ex)}
                              className="text-left flex flex-col cursor-pointer"
                            >
                              <div className="aspect-[4/3] w-full overflow-hidden rounded-md bg-[#e7e2d7]">
                                <img
                                  src={ex.image}
                                  alt={ex.alt}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                              </div>
                              <p className="mt-3 text-xs text-[#7c6122] font-medium">
                                {ex.kicker}
                              </p>
                              <h3
                                className="mt-1 text-lg font-semibold text-[#0f2f1f] leading-snug group-hover:underline underline-offset-4"
                                style={SERIF_FONT}
                              >
                                {ex.title}
                              </h3>
                              <p className="mt-1.5 text-sm text-[#4a554f] leading-relaxed">
                                {ex.summary}
                              </p>
                            </button>
                          </article>
                        ))}
                      </div>
                    </section>

                    {/* Core Academic Databases */}
                    <section>
                      <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#d9d3c7]">
                        <h2 className="text-xl font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                          Core Research Databases
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('databases')}
                          className="text-xs font-medium text-[#0f2f1f] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                        >
                          Browse all <span className="tabular-nums">{DATABASES.length}</span> databases
                        </button>
                      </div>

                      <div className="mt-2 divide-y divide-[#e6e1d6]">
                        {DATABASES.slice(0, 6).map((db) => (
                          <div
                            key={db.name}
                            className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => openSsoModal(db.name)}
                                className="text-base font-semibold text-[#0f2f1f] hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer text-left"
                                style={SERIF_FONT}
                              >
                                <span>{db.name}</span>
                                <ExternalLink className="w-3.5 h-3.5 text-[#7a847e] shrink-0" aria-hidden="true" />
                              </button>
                              <p className="mt-0.5 text-xs text-[#4f5b54] max-w-2xl leading-relaxed">
                                {db.desc}
                              </p>
                            </div>
                            <p className="text-xs text-[#647069] whitespace-nowrap shrink-0 tabular-nums">
                              {db.subject} · {db.coverage}
                            </p>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Selected New Acquisitions */}
                    <section>
                      <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#d9d3c7]">
                        <h2 className="text-xl font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                          Recently Added Holdings
                        </h2>
                      </div>
                      <div className="mt-2 divide-y divide-[#e6e1d6]">
                        {SAMPLE_CATALOG.slice(0, 4).map((rec) => {
                          const isSaved = savedIds.includes(rec.id);
                          return (
                            <article key={rec.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="text-xs text-[#6e7972]">
                                  {rec.type} · {rec.year} · <span className="font-mono tabular-nums">{rec.callNo}</span>
                                </p>
                                <h3 className="text-base font-semibold text-[#0f2f1f] mt-0.5" style={SERIF_FONT}>
                                  {rec.title}
                                </h3>
                                <p className="text-xs text-[#4b5650] mt-0.5">{rec.author}</p>
                              </div>
                              <div className="flex items-center gap-4 text-xs shrink-0 pt-0.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCiteItem(rec);
                                    setCiteStyle('APA');
                                  }}
                                  className="font-medium text-[#0f2f1f] hover:underline underline-offset-4 cursor-pointer"
                                >
                                  Cite
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleSaveItem(rec.id)}
                                  className="font-medium text-[#0f2f1f] hover:underline underline-offset-4 cursor-pointer"
                                >
                                  {isSaved ? 'Saved' : 'Save'}
                                </button>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  </>
                )}

                {activeTab === 'databases' && (
                  <section className="space-y-6">
                    <div className="pb-4 border-b border-[#d9d3c7]">
                      <h2 className="text-2xl font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                        Databases A–Z
                      </h2>
                      <p className="mt-1 text-sm text-[#4c5851]">
                        Licensed scholarly indexes and full-text archives available on campus and via NSU EZproxy.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        value={dbFilter}
                        onChange={(e) => setDbFilter(e.target.value)}
                        placeholder="Filter by title or keyword..."
                        aria-label="Filter databases"
                        className="flex-1 h-10 px-3.5 text-sm border border-[#d6d0c4] rounded-md bg-white text-[#1c231f] focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25"
                      />
                      <select
                        value={dbSubject}
                        onChange={(e) => setDbSubject(e.target.value)}
                        aria-label="Filter by subject"
                        className="h-10 px-3 text-sm border border-[#d6d0c4] rounded-md bg-white text-[#1c231f] focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25 cursor-pointer"
                      >
                        {dbSubjects.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub === 'All' ? 'All Subjects' : sub}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* A–Z Alphabet Jump Bar */}
                    <div className="flex flex-wrap gap-1">
                      {dbLetters.map((letter) => {
                        const active = dbLetter === letter;
                        return (
                          <button
                            key={letter}
                            type="button"
                            onClick={() => setDbLetter(letter)}
                            className={`px-2.5 py-1 min-h-[32px] text-xs font-medium rounded transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0f2f1f] text-white'
                                : 'bg-white border border-[#e3ded3] text-[#3a453f] hover:border-[#0f2f1f]/40'
                            }`}
                          >
                            {letter}
                          </button>
                        );
                      })}
                    </div>

                    <div className="bg-white border border-[#e3ded3] rounded-md px-5 divide-y divide-[#ece7dc]">
                      {filteredDatabases.length === 0 ? (
                        <p className="py-8 text-sm text-[#5b665f] text-center">
                          No databases match your current filter.
                        </p>
                      ) : (
                        filteredDatabases.map((db) => (
                          <div key={db.name} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div>
                              <button
                                type="button"
                                onClick={() => openSsoModal(db.name)}
                                className="text-base font-semibold text-[#0f2f1f] hover:underline underline-offset-4 inline-flex items-center gap-1.5 cursor-pointer text-left"
                                style={SERIF_FONT}
                              >
                                {db.name}
                                <ExternalLink className="w-3.5 h-3.5 text-[#7a847e]" aria-hidden="true" />
                              </button>
                              <p className="text-xs text-[#4f5b54] mt-1 leading-relaxed max-w-2xl">{db.desc}</p>
                              <p className="text-xs text-[#6e7972] mt-1.5 tabular-nums">
                                {db.subject} · {db.coverage} · {db.access}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => openSsoModal(db.name)}
                              className="text-xs font-medium text-[#0f2f1f] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Connect
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </section>
                )}

                {activeTab === 'reserves' && (
                  <section className="space-y-6">
                    <div className="pb-4 border-b border-[#d9d3c7]">
                      <h2 className="text-2xl font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                        Course Reserves
                      </h2>
                      <p className="mt-1 text-sm text-[#4c5851]">
                        Instructor-requested textbooks and reading packets held at the Founders 1st Floor Circulation Desk.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-1 p-1 bg-[#ede8dd] rounded-md self-start">
                        {['Winter 2026', 'Fall 2025'].map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setReserveTerm(term)}
                            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                              reserveTerm === term
                                ? 'bg-white text-[#0f2f1f] shadow-xs'
                                : 'text-[#4c5851] hover:text-[#0f2f1f]'
                            }`}
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                      <input
                        type="text"
                        value={reserveFilter}
                        onChange={(e) => setReserveFilter(e.target.value)}
                        placeholder="Course code, title, or instructor..."
                        aria-label="Filter course reserves"
                        className="h-10 px-3.5 text-sm border border-[#d6d0c4] rounded-md bg-white text-[#1c231f] focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25 sm:w-72"
                      />
                    </div>

                    <div className="bg-white border border-[#e3ded3] rounded-md overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-[#dfd9cc] text-[#535f58] text-xs">
                            <th className="py-3 px-4 font-semibold">Course</th>
                            <th className="py-3 px-4 font-semibold">Instructor</th>
                            <th className="py-3 px-4 font-semibold">Reserved Text &amp; Call No.</th>
                            <th className="py-3 px-4 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ece7dc]">
                          {filteredReserves.map((row) => (
                            <tr
                              key={`${row.term}-${row.course}`}
                              onClick={() => setReserveDetail(row)}
                              className="hover:bg-[#f7f4ec] transition-colors cursor-pointer"
                            >
                              <td className="py-3.5 px-4 font-semibold text-[#0f2f1f] whitespace-nowrap">{row.course}</td>
                              <td className="py-3.5 px-4 text-[#3e4a43] whitespace-nowrap">{row.instructor}</td>
                              <td className="py-3.5 px-4">
                                <div className="font-medium text-[#1c231f]">{row.text}</div>
                                <div className="text-xs font-mono tabular-nums text-[#67736c]">{row.callNo}</div>
                              </td>
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                <div className="text-[#1b5737] font-medium">{row.copies}</div>
                                <div className="text-xs text-[#67736c]">{row.loan}</div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                {activeTab === 'guides' && (
                  <section className="space-y-8">
                    <div className="pb-4 border-b border-[#d9d3c7]">
                      <h2 className="text-2xl font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                        Citation &amp; Research Guides
                      </h2>
                      <p className="mt-1 text-sm text-[#4c5851]">
                        Quickly format references in APA 7, MLA 9, or Chicago 17 and connect with subject liaison librarians.
                      </p>
                    </div>

                    {/* Working Citation Builder */}
                    <div className="bg-white border border-[#e3ded3] rounded-md p-6 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-lg font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                          Quick Citation Builder
                        </h3>
                        <div className="inline-flex items-center gap-1 p-1 bg-[#ede8dd] rounded-md">
                          {['APA', 'MLA', 'Chicago'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setBuilderStyle(st)}
                              className={`px-3 py-1 text-xs font-medium rounded transition-colors cursor-pointer ${
                                builderStyle === st ? 'bg-white text-[#0f2f1f] shadow-xs' : 'text-[#4c5851]'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <label className="space-y-1">
                          <span className="font-medium text-[#3c4741]">Author</span>
                          <input
                            type="text"
                            value={builderAuthor}
                            onChange={(e) => setBuilderAuthor(e.target.value)}
                            className="w-full h-10 px-3 rounded-md border border-[#d6d0c4] bg-white text-sm text-[#1c231f] focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="font-medium text-[#3c4741]">Year</span>
                          <input
                            type="text"
                            value={builderYear}
                            onChange={(e) => setBuilderYear(e.target.value)}
                            className="w-full h-10 px-3 rounded-md border border-[#d6d0c4] bg-white text-sm text-[#1c231f] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25"
                          />
                        </label>
                        <label className="space-y-1 sm:col-span-2">
                          <span className="font-medium text-[#3c4741]">Title</span>
                          <input
                            type="text"
                            value={builderTitle}
                            onChange={(e) => setBuilderTitle(e.target.value)}
                            className="w-full h-10 px-3 rounded-md border border-[#d6d0c4] bg-white text-sm text-[#1c231f] focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25"
                          />
                        </label>
                        <label className="space-y-1 sm:col-span-2">
                          <span className="font-medium text-[#3c4741]">Publisher or Journal</span>
                          <input
                            type="text"
                            value={builderPublisher}
                            onChange={(e) => setBuilderPublisher(e.target.value)}
                            className="w-full h-10 px-3 rounded-md border border-[#d6d0c4] bg-white text-sm text-[#1c231f] focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25"
                          />
                        </label>
                      </div>

                      <div className="pt-4 border-t border-[#ece7dc] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <p className="text-sm text-[#1c231f] leading-relaxed" style={SERIF_FONT}>
                          {builderCitation}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyText(builderCitation, 'builder')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-md bg-[#0f2f1f] hover:bg-[#17432c] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {copiedKey === 'builder' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedKey === 'builder' ? 'Copied' : 'Copy citation'}</span>
                        </button>
                      </div>
                    </div>

                    {/* Subject Librarians */}
                    <div>
                      <h3 className="text-lg font-semibold text-[#0f2f1f] pb-3 border-b border-[#d9d3c7]" style={SERIF_FONT}>
                        Subject Liaison Librarians
                      </h3>
                      <div className="divide-y divide-[#e6e1d6]">
                        {LIBRARIANS.map((lib) => (
                          <div key={lib.email} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="text-base font-semibold text-[#0f2f1f]" style={SERIF_FONT}>{lib.name}</div>
                              <p className="text-xs text-[#4b5650] mt-0.5">{lib.dept}</p>
                              <p className="text-xs text-[#6a756f] mt-1">{lib.office} · Office hours: {lib.hours} · {lib.email}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => openSsoModal(`Consultation with ${lib.name}`)}
                              className="text-xs font-medium text-[#0f2f1f] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                            >
                              Book appointment
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                )}

                {activeTab === 'hours' && (
                  <section className="space-y-8">
                    <div className="pb-4 border-b border-[#d9d3c7]">
                      <h2 className="text-2xl font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                        Hours &amp; Study Spaces
                      </h2>
                      <p className="mt-1 text-sm text-[#4c5851]">
                        Winter Term 2026 operating hours and group study room reservations at Founders Memorial Library.
                      </p>
                    </div>

                    {/* Weekly Schedule Matrix */}
                    <div className="bg-white border border-[#e3ded3] rounded-md overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-[#dfd9cc] text-[#535f58] text-xs">
                            <th className="py-3 px-4 font-semibold">Location</th>
                            <th className="py-3 px-4 font-semibold">Mon–Thu</th>
                            <th className="py-3 px-4 font-semibold">Fri</th>
                            <th className="py-3 px-4 font-semibold">Sat</th>
                            <th className="py-3 px-4 font-semibold">Sun</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#ece7dc] tabular-nums">
                          {WEEKLY_HOURS.map((row) => (
                            <tr key={row.branch}>
                              <td className="py-3 px-4 font-medium text-[#0f2f1f] whitespace-nowrap">{row.branch}</td>
                              <td className="py-3 px-4 text-[#3e4a43] whitespace-nowrap">{row.monThu}</td>
                              <td className="py-3 px-4 text-[#3e4a43] whitespace-nowrap">{row.fri}</td>
                              <td className="py-3 px-4 text-[#3e4a43] whitespace-nowrap">{row.sat}</td>
                              <td className="py-3 px-4 text-[#3e4a43] whitespace-nowrap">{row.sun}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Study Room Reservations */}
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-lg font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                          Reserve a Study Room
                        </h3>
                        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#ede8dd] rounded-md">
                          {TIME_SLOTS.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setSelectedSlot(slot)}
                              className={`px-2.5 py-1 text-xs font-medium rounded tabular-nums cursor-pointer ${
                                selectedSlot === slot ? 'bg-white text-[#0f2f1f] shadow-xs' : 'text-[#4c5851]'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-white border border-[#e3ded3] rounded-md px-5 divide-y divide-[#ece7dc]">
                        {rooms.map((room) => (
                          <div key={room.id} className="py-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="text-sm font-semibold text-[#0f2f1f]">{room.name}</div>
                              <p className="text-xs text-[#5d6962] mt-0.5">
                                {room.floor} · {room.capacity} · {room.equipment}
                              </p>
                            </div>
                            {room.available ? (
                              <button
                                type="button"
                                onClick={() => handleRequestRoom(room.id)}
                                className="px-3.5 py-2 min-h-[36px] rounded-md bg-[#0f2f1f] hover:bg-[#16422c] text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
                              >
                                {room.heldSlot ? `Hold pending (${room.heldSlot})` : `Reserve ${selectedSlot}`}
                              </button>
                            ) : (
                              <span className="text-xs font-medium text-[#8a5d1c] tabular-nums">
                                Booked until {room.until}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>
                )}
              </div>

              {/* Quiet Editorial Sidebar */}
              <aside className="space-y-8 lg:pl-6 lg:border-l lg:border-[#e3ded3]">
                <section>
                  <h2 className="text-base font-semibold text-[#0f2f1f] pb-2.5 border-b border-[#d9d3c7]" style={SERIF_FONT}>
                    Today&apos;s Hours
                  </h2>
                  <ul className="divide-y divide-[#ece7dc] text-xs mt-1 tabular-nums">
                    {WEEKLY_HOURS.map((b) => (
                      <li key={b.branch} className="py-3 flex items-baseline justify-between gap-3">
                        <span className="text-[#2e3832]">{b.branch}</span>
                        <span className="font-medium text-[#0f2f1f] whitespace-nowrap">{b.monThu}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <div className="flex items-baseline justify-between gap-2 pb-2.5 border-b border-[#d9d3c7]">
                    <h2 className="text-base font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                      Quick Services
                    </h2>
                  </div>
                  <ul className="divide-y divide-[#ece7dc] text-sm mt-1">
                    {[
                      { label: 'Ask a Librarian (24/7 Chat)', action: () => openSsoModal('Ask a Librarian Chat') },
                      { label: 'Interlibrary Loan (ILLiad)', action: () => openSsoModal('Interlibrary Loan (ILLiad)') },
                      { label: 'Schedule Research Consultation', action: () => openSsoModal('Librarian Appointment Scheduler') },
                      { label: 'NSU Digital Commons Theses', action: () => openSsoModal('NSU Digital Commons') },
                      { label: 'Wireless Printing (PawPrint)', action: () => openSsoModal('PawPrint Portal') },
                    ].map((link) => (
                      <li key={link.label}>
                        <button
                          type="button"
                          onClick={link.action}
                          className="w-full py-2.5 flex items-center justify-between gap-2 text-left text-[#2b3630] hover:text-[#0f2f1f] transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-medium">{link.label}</span>
                          <ChevronRight className="w-3.5 h-3.5 text-[#8d968f] shrink-0" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h2 className="text-base font-semibold text-[#0f2f1f] pb-2.5 border-b border-[#d9d3c7]" style={SERIF_FONT}>
                    Workshops &amp; Notices
                  </h2>
                  <div className="mt-3 space-y-4 text-xs text-[#4b5650] leading-relaxed">
                    <div>
                      <div className="font-semibold text-[#0f2f1f]">Zotero &amp; Citation Management Drop-In</div>
                      <p className="mt-0.5">Tuesdays &amp; Thursdays, 2:00 PM – 4:00 PM in Commons Seminar Room 108.</p>
                    </div>
                    <div>
                      <div className="font-semibold text-[#0f2f1f]">LaTeX for Senior Theses</div>
                      <p className="mt-0.5">Wednesday, January 21 at 3:30 PM · Registration open via Canvas.</p>
                    </div>
                    <div>
                      <div className="font-semibold text-[#0f2f1f]">Interlibrary Loan Processing</div>
                      <p className="mt-0.5">Requests submitted after Friday at 4:00 PM are routed Monday morning.</p>
                    </div>
                  </div>
                </section>
              </aside>
            </div>
          </main>

          {/* Institutional Footer */}
          <footer className="bg-[#0d2619] text-[#d5dfd8] border-t border-[#1e432e] mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
              <div className="space-y-2.5">
                <div className="text-base font-semibold text-white" style={SERIF_FONT}>
                  Northbridge State University
                </div>
                <p className="text-[#bcc9c1] leading-relaxed">
                  Founders Memorial Library<br />
                  800 College Avenue<br />
                  Northbridge, VT 05658
                </p>
                <div className="flex items-center gap-2 text-[#dce6df]">
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="tabular-nums">(802) 555-0194</span>
                </div>
                <div className="flex items-center gap-2 text-[#dce6df]">
                  <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Campus Map · Building 14</span>
                </div>
                <div className="flex items-center gap-2 text-[#dce6df]">
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>library@northbridge.edu</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="font-semibold text-white text-xs">Collections &amp; Research</div>
                <ul className="space-y-2 text-[#c4d1c9]">
                  <li><button type="button" onClick={() => setActiveTab('databases')} className="hover:text-white cursor-pointer">Databases A–Z</button></li>
                  <li><button type="button" onClick={() => setActiveTab('reserves')} className="hover:text-white cursor-pointer">Course Reserves</button></li>
                  <li><button type="button" onClick={() => setActiveTab('guides')} className="hover:text-white cursor-pointer">Citation &amp; Style Manuals</button></li>
                  <li><button type="button" onClick={() => openSsoModal('Special Collections & Archives')} className="hover:text-white cursor-pointer">Special Collections</button></li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <div className="font-semibold text-white text-xs">Patron Services</div>
                <ul className="space-y-2 text-[#c4d1c9]">
                  <li><button type="button" onClick={() => setActiveTab('hours')} className="hover:text-white cursor-pointer">Reserve a Study Room</button></li>
                  <li><button type="button" onClick={() => openSsoModal('Interlibrary Loan (ILLiad)')} className="hover:text-white cursor-pointer">Interlibrary Loan</button></li>
                  <li><button type="button" onClick={() => openSsoModal('Faculty Reserves Request')} className="hover:text-white cursor-pointer">Faculty Reserves Request</button></li>
                  <li><button type="button" onClick={() => openSsoModal('Accessibility Services')} className="hover:text-white cursor-pointer">Accessibility Support</button></li>
                </ul>
              </div>

              <div className="space-y-2.5">
                <div className="font-semibold text-white text-xs">Accreditation &amp; Policies</div>
                <p className="text-[#bcc9c1] leading-relaxed">
                  Member of the Association of College &amp; Research Libraries (ACRL) and the Federal Depository Library Program.
                </p>
                <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-[#d5dfd8]">
                  <span>Privacy</span>
                  <span>FERPA</span>
                  <span>Accessibility</span>
                  <span>Title IX</span>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 bg-[#081a11]">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#9fb0a5]">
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

          {/* Authentic Shibboleth / NetID SSO Modal */}
          <AnimatePresence>
            {ssoModal && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
                onClick={() => setSsoModal(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.97, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md bg-white border border-[#d9d3c7] rounded-md shadow-2xl overflow-hidden"
                >
                  <div className="bg-[#0f2f1f] text-white px-6 py-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-[#e6cf99]">Northbridge Single Sign-On</p>
                      <h3 className="text-base font-semibold" style={SERIF_FONT}>
                        {ssoModal.serviceName}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSsoModal(null)}
                      aria-label="Close sign in dialog"
                      className="p-1 text-white/75 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSsoSubmit} className="p-6 space-y-4">
                    <p className="text-xs text-[#4b5650] leading-relaxed">
                      Sign in with your Northbridge NetID (<span className="font-mono">@northbridge.edu</span>) and password. Duo two-factor authentication may be required off campus.
                    </p>

                    {ssoError && (
                      <div className="p-3 rounded bg-[#fdf2f0] border border-[#e6bcb5] text-xs text-[#7d2417] leading-relaxed flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{ssoError}</span>
                      </div>
                    )}

                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[#2c3630]">Northbridge NetID</span>
                      <input
                        type="text"
                        value={ssoNetId}
                        onChange={(e) => setSsoNetId(e.target.value)}
                        placeholder="e.g. jsmith26"
                        autoComplete="username"
                        className="w-full h-10 px-3 text-sm rounded border border-[#d0cabd] focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[#2c3630]">Password</span>
                      <input
                        type="password"
                        value={ssoPassword}
                        onChange={(e) => setSsoPassword(e.target.value)}
                        autoComplete="current-password"
                        className="w-full h-10 px-3 text-sm rounded border border-[#d0cabd] focus:outline-none focus:ring-2 focus:ring-[#0f2f1f]/25"
                      />
                    </label>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-[11px] text-[#6a756f]">IT Help Desk: (802) 555-0140</span>
                      <button
                        type="submit"
                        className="px-5 py-2 min-h-[38px] rounded bg-[#0f2f1f] hover:bg-[#17432c] text-white text-xs font-semibold cursor-pointer"
                      >
                        Sign In
                      </button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Cite Modal */}
          <AnimatePresence>
            {citeItem && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                onClick={() => setCiteItem(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg bg-white border border-[#d9d3c7] rounded-md p-6 space-y-4 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#7c6122]">Export Citation</p>
                      <h3 className="text-lg font-semibold text-[#0f2f1f] mt-0.5" style={SERIF_FONT}>
                        {citeItem.title}
                      </h3>
                    </div>
                    <button type="button" onClick={() => setCiteItem(null)} aria-label="Close citation dialog" className="p-1 text-[#5d6962] hover:text-[#0f2f1f] cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1 p-1 bg-[#ede8dd] rounded-md">
                    {['APA', 'MLA', 'Chicago'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setCiteStyle(st)}
                        className={`px-3 py-1 text-xs font-medium rounded cursor-pointer ${
                          citeStyle === st ? 'bg-white text-[#0f2f1f] shadow-xs' : 'text-[#4c5851]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="p-4 bg-[#faf8f4] border border-[#e3ded3] rounded text-sm text-[#1c231f] leading-relaxed" style={SERIF_FONT}>
                    {formatCitation(citeItem, citeStyle)}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyText(formatCitation(citeItem, citeStyle), 'modal')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0f2f1f] hover:bg-[#17432c] text-white text-xs font-medium cursor-pointer"
                    >
                      {copiedKey === 'modal' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedKey === 'modal' ? 'Copied' : 'Copy citation'}</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Exhibition Detail Modal */}
          <AnimatePresence>
            {activeExhibit && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
                onClick={() => setActiveExhibit(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-xl bg-white border border-[#d9d3c7] rounded-md overflow-hidden shadow-2xl"
                >
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#e7e2d7]">
                    <img
                      src={activeExhibit.image}
                      alt={activeExhibit.alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs text-[#7c6122] font-medium">{activeExhibit.kicker}</p>
                        <h3 className="text-xl font-semibold text-[#0f2f1f] mt-1" style={SERIF_FONT}>
                          {activeExhibit.title}
                        </h3>
                      </div>
                      <button type="button" onClick={() => setActiveExhibit(null)} aria-label="Close exhibition details" className="p-1 text-[#5d6962] hover:text-[#0f2f1f] cursor-pointer">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-sm text-[#3d4842] leading-relaxed">{activeExhibit.details}</p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Reserve Slip Modal */}
          <AnimatePresence>
            {reserveDetail && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
                onClick={() => setReserveDetail(null)}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-md bg-white border border-[#d9d3c7] rounded-md p-6 space-y-3 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#7c6122]">{reserveDetail.term} · {reserveDetail.course}</p>
                      <h3 className="text-lg font-semibold text-[#0f2f1f] mt-0.5" style={SERIF_FONT}>
                        {reserveDetail.text}
                      </h3>
                    </div>
                    <button type="button" onClick={() => setReserveDetail(null)} aria-label="Close reserve details" className="p-1 text-[#5d6962] hover:text-[#0f2f1f] cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <dl className="text-xs divide-y divide-[#ece7dc] pt-1">
                    <div className="py-2 flex justify-between"><dt className="text-[#647069]">Course Title</dt><dd className="font-medium text-[#1c231f]">{reserveDetail.title}</dd></div>
                    <div className="py-2 flex justify-between"><dt className="text-[#647069]">Instructor</dt><dd className="font-medium text-[#1c231f]">{reserveDetail.instructor}</dd></div>
                    <div className="py-2 flex justify-between"><dt className="text-[#647069]">Call Number</dt><dd className="font-mono tabular-nums text-[#0f2f1f]">{reserveDetail.callNo}</dd></div>
                    <div className="py-2 flex justify-between"><dt className="text-[#647069]">Loan Policy</dt><dd className="font-medium text-[#1c231f]">{reserveDetail.loan}</dd></div>
                    <div className="py-2 flex justify-between"><dt className="text-[#647069]">Availability</dt><dd className="font-medium text-[#1b5737]">{reserveDetail.copies}</dd></div>
                  </dl>
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const name = `${reserveDetail.course} Electronic Reserve`;
                        setReserveDetail(null);
                        openSsoModal(name);
                      }}
                      className="px-4 py-2 rounded bg-[#0f2f1f] hover:bg-[#16422c] text-white text-xs font-medium cursor-pointer"
                    >
                      Request Digital Copy
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Saved Reading List Drawer */}
          <AnimatePresence>
            {savedDrawerOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/45 flex justify-end"
                onClick={() => setSavedDrawerOpen(false)}
              >
                <motion.aside
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-sm bg-white h-full border-l border-[#d9d3c7] p-6 flex flex-col shadow-2xl"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-[#e3ded3]">
                    <h3 className="text-lg font-semibold text-[#0f2f1f]" style={SERIF_FONT}>
                      Saved Reading List
                    </h3>
                    <button type="button" onClick={() => setSavedDrawerOpen(false)} aria-label="Close saved items" className="p-1 text-[#5d6962] hover:text-[#0f2f1f] cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto py-4">
                    {savedItems.length === 0 ? (
                      <p className="text-xs text-[#647069] leading-relaxed">
                        No saved records yet. Click &ldquo;Save&rdquo; on any book or article from OneSearch to collect citations here.
                      </p>
                    ) : (
                      <ul className="divide-y divide-[#ece7dc]">
                        {savedItems.map((item) => (
                          <li key={item.id} className="py-3 space-y-1">
                            <div className="text-sm font-semibold text-[#0f2f1f]" style={SERIF_FONT}>{item.title}</div>
                            <div className="text-xs text-[#5d6962] font-mono tabular-nums">{item.callNo}</div>
                            <div className="flex items-center gap-4 pt-1 text-xs">
                              <button
                                type="button"
                                onClick={() => {
                                  setSavedDrawerOpen(false);
                                  setCiteItem(item);
                                }}
                                className="font-medium text-[#0f2f1f] hover:underline cursor-pointer"
                              >
                                Cite
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleSaveItem(item.id)}
                                className="font-medium text-[#7d2417] hover:underline cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </motion.aside>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
