export const LEGAL_VERSION = '2026-12-16';
const LEGAL_STORAGE_KEY = 'recess_legal_accepted_v1';

export function getLegalAcceptance() {
  try {
    const raw = localStorage.getItem(LEGAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.accepted === true && parsed.version === LEGAL_VERSION) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function hasAcceptedLegal() {
  return Boolean(getLegalAcceptance());
}

export function acceptLegalTerms() {
  const record = {
    accepted: true,
    version: LEGAL_VERSION,
    acceptedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(LEGAL_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage errors
  }
  return record;
}

export function clearLegalAcceptance() {
  try {
    localStorage.removeItem(LEGAL_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const LEGAL_SECTIONS = [
  {
    id: 'terms',
    title: 'Terms & Conditions',
    updated: 'Effective December 16, 2026',
    intro:
      'By accessing or using Recess Arcade (including the web storefront, Desktop App launchers, Music Player, and Web Proxy), you agree to be bound by these Terms & Conditions.',
    blocks: [
      {
        heading: '1. Eligibility & Responsible Use',
        body: 'Recess Arcade is provided for personal entertainment and educational break-time use. You are responsible for ensuring your use complies with local laws and any network or device policies applicable to your connection.',
      },
      {
        heading: '2. Third-Party Games & External Mirrors',
        body: 'Browser games, embedded streams, and downloadable release packages are hosted by or sourced from their respective creators and third-party mirrors. Recess Arcade does not claim ownership over third-party game assets or trademarks.',
      },
      {
        heading: '3. Web Proxy Acceptable Use',
        body: 'The built-in Web Proxy is intended for lawful browsing and viewing public web content. You agree not to use the proxy to attack, scrape abusively, distribute malware, bypass paywalls unlawfully, or transmit illegal material.',
      },
      {
        heading: '4. Recess Arcade Accounts',
        body: 'Creating a Recess Arcade account is optional. If you sign in with Google to create a profile, you are responsible for keeping your Google credentials secure and choosing an appropriate, respectful gamertag.',
      },
      {
        heading: '5. Disclaimer & Limitation of Liability',
        body: 'Recess Arcade is provided "as is" and "as available" without warranties of any kind. We are not liable for lost browser saves, third-party site outages, or external download behavior.',
      },
    ],
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    updated: 'Effective December 16, 2026',
    intro:
      'Your privacy matters. Recess Arcade minimizes data collection and keeps your gameplay history under your direct control.',
    blocks: [
      {
        heading: '1. Information Stored Locally',
        body: 'Without an account, your favorites, recently played history, theme, visual quality settings, music queue links, and legal acceptance status are stored strictly inside your own browser storage (localStorage).',
      },
      {
        heading: '2. Optional Account & Cloud Sync Data',
        body: 'When you choose to create a Recess Arcade Account using Google Sign-In, we store your Firebase User ID (UID), Google email address, chosen username, avatar badge, synced favorites, recent game IDs, theme/accent preferences, and accepted Terms version in Cloud Firestore strictly under private owner-only rules.',
      },
      {
        heading: '3. No Data Selling or Ad Tracking',
        body: 'We never sell, rent, or trade your personal information or gameplay activity to advertisers, data brokers, or third-party marketing networks.',
      },
      {
        heading: '4. Web Proxy Requests',
        body: 'When using the Web Proxy, requested URLs are fetched in real time by the proxy server or selected public CORS relay to render the page. We do not maintain permanent browsing logs of your proxy sessions.',
      },
      {
        heading: '5. Data Deletion & Export',
        body: 'You can export a JSON backup of your settings, erase local browser site data in Settings -> Save Data, or permanently delete your cloud account record anytime from the Account dialog.',
      },
    ],
  },
  {
    id: 'cookies',
    title: 'Cookies & Storage',
    updated: 'Effective December 16, 2026',
    intro:
      'Recess Arcade uses browser storage and essential session tokens solely to keep the app working smoothly.',
    blocks: [
      {
        heading: '1. Essential Local Storage Keys',
        body: 'We store preferences (recess_theme, recess_prefs, recess_tab_cloak), library state (recess_favorites, recess_recent), queued music links (recess_music_links), and your policy confirmation (recess_legal_accepted_v1).',
      },
      {
        heading: '2. Authentication & Desktop Session Tokens',
        body: 'If you sign into a Recess Arcade Account, Firebase Authentication stores a secure session token locally so you stay signed in across reloads. Installed Desktop App launches also use a session flag to skip the university decoy screen.',
      },
      {
        heading: '3. Third-Party Embeds',
        body: 'Embedded games, YouTube/Spotify music frames, or proxied pages may set their own storage or cookies subject to those external services’ privacy policies.',
      },
    ],
  },
  {
    id: 'community',
    title: 'Acceptable Use & DMCA',
    updated: 'Effective December 16, 2026',
    intro:
      'Guidelines covering fair use, downloadable packages, and intellectual property respect.',
    blocks: [
      {
        heading: '1. Respect Copyright & Creators',
        body: 'All third-party game titles, artwork, and audio remain the property of their respective owners. Do not redistribute copyrighted builds commercially.',
      },
      {
        heading: '2. Safety & Security',
        body: 'Do not attempt to exploit, overload, or abuse the Express proxy endpoint, Firebase database rules, or account authentication endpoints.',
      },
      {
        heading: '3. Desktop App Launchers',
        body: 'The Recess Arcade Desktop App (PWA install and OS launcher scripts for Windows, Chromebook, Linux, and macOS) launches Recess Arcade directly without the Northbridge State University decoy layer.',
      },
    ],
  },
];
