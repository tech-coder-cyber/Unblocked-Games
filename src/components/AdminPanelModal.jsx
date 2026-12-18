import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Crown,
  Gamepad2,
  Megaphone,
  MessageSquare,
  Newspaper,
  Pin,
  PlusCircle,
  Power,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
  Flag,
  Inbox,
} from 'lucide-react';
import {
  adminDeleteGameReport,
  adminDeleteGameRequest,
  adminFetchRegisteredHandles,
  adminUpdateReportStatus,
  adminUpdateRequestStatus,
  deleteGameComment,
  subscribeToGameComments,
  subscribeToGameReports,
  subscribeToGameRequests,
} from '../utils/firebase.js';

const ADMIN_TABS = [
  { id: 'maintenance', label: 'Site & Maintenance', icon: Power },
  { id: 'announcement', label: 'Announcements', icon: Megaphone },
  { id: 'games', label: 'Add / Remove Games', icon: Gamepad2 },
  { id: 'reports', label: 'Broken Reports', icon: Flag },
  { id: 'requests', label: 'Game Requests', icon: Inbox },
  { id: 'spotlight', label: 'Spotlight Pins', icon: Pin },
  { id: 'news', label: 'News Updates', icon: Newspaper },
  { id: 'community', label: 'Users & Moderation', icon: Users },
];

const ANNOUNCEMENT_TONES = [
  { id: 'info', label: 'Info (Cyan)' },
  { id: 'success', label: 'Success (Emerald)' },
  { id: 'warning', label: 'Notice (Amber)' },
  { id: 'alert', label: 'Alert (Rose)' },
];

export default function AdminPanelModal({
  isOpen,
  siteConfig,
  activeGames = [],
  removedGames = [],
  customNewsPosts = [],
  gameStatsMap = {},
  onUpdateSiteConfig,
  onAddGame,
  onRemoveGame,
  onRestoreGame,
  onPublishNewsPost,
  onDeleteNewsPost,
  onStatsChange,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState('maintenance');
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState(null);

  // Maintenance state
  const [maintenanceEnabled, setMaintenanceEnabled] = useState(Boolean(siteConfig?.maintenanceEnabled));
  const [maintenanceTitle, setMaintenanceTitle] = useState(
    siteConfig?.maintenanceTitle || 'Recess Arcade Under Maintenance'
  );
  const [maintenanceMessage, setMaintenanceMessage] = useState(
    siteConfig?.maintenanceMessage || 'We are updating the arcade catalog and servers. Check back shortly.'
  );

  // Announcement state
  const [announcementActive, setAnnouncementActive] = useState(Boolean(siteConfig?.announcementActive));
  const [announcementTone, setAnnouncementTone] = useState(siteConfig?.announcementTone || 'info');
  const [announcementText, setAnnouncementText] = useState(siteConfig?.announcementText || '');

  // Spotlight pins
  const [pinnedIds, setPinnedIds] = useState(siteConfig?.pinnedGameIds || []);

  // Add Game form
  const [showAddForm, setShowAddForm] = useState(false);
  const [gameForm, setGameForm] = useState({
    title: '',
    category: 'Arcade',
    players: '1 Player',
    difficulty: 'Arcade',
    description: '',
    gameUrl: '',
    thumbnail: '',
    tip: '',
    note: '',
    imageFit: 'cover',
    featured: false,
  });
  const [gameSearch, setGameSearch] = useState('');
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);

  // News form
  const [newsTitle, setNewsTitle] = useState('');
  const [newsArea, setNewsArea] = useState('Site Update');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsItemsText, setNewsItemsText] = useState('');

  // Community & moderation
  const [handles, setHandles] = useState([]);
  const [handlesLoading, setHandlesLoading] = useState(false);
  const [selectedModGameId, setSelectedModGameId] = useState('');
  const [modComments, setModComments] = useState([]);
  const [modCommentsLoading, setModCommentsLoading] = useState(false);

  // Broken game reports & player game requests
  const [reports, setReports] = useState([]);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    if (!isOpen) {
      setBanner(null);
      setConfirmRemoveId(null);
      return undefined;
    }

    setMaintenanceEnabled(Boolean(siteConfig?.maintenanceEnabled));
    setMaintenanceTitle(siteConfig?.maintenanceTitle || 'Recess Arcade Under Maintenance');
    setMaintenanceMessage(
      siteConfig?.maintenanceMessage ||
        'We are updating the arcade catalog and servers. Check back shortly.'
    );
    setAnnouncementActive(Boolean(siteConfig?.announcementActive));
    setAnnouncementTone(siteConfig?.announcementTone || 'info');
    setAnnouncementText(siteConfig?.announcementText || '');
    setPinnedIds(Array.isArray(siteConfig?.pinnedGameIds) ? siteConfig.pinnedGameIds : []);

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, siteConfig, onClose]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'community') return undefined;
    let active = true;
    setHandlesLoading(true);
    adminFetchRegisteredHandles()
      .then((list) => {
        if (active && Array.isArray(list)) setHandles(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setHandlesLoading(false);
      });

    if (!selectedModGameId && activeGames.length > 0) {
      const firstWithComments =
        activeGames.find((g) => (gameStatsMap[g.id]?.commentsCount || 0) > 0) || activeGames[0];
      if (firstWithComments) setSelectedModGameId(firstWithComments.id);
    }
    return () => {
      active = false;
    };
  }, [isOpen, activeTab, activeGames, gameStatsMap, selectedModGameId]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'community' || !selectedModGameId) {
      setModComments([]);
      return undefined;
    }
    setModCommentsLoading(true);
    const unsub = subscribeToGameComments(
      selectedModGameId,
      (list) => {
        setModComments(list);
        setModCommentsLoading(false);
      },
      () => {
        setModCommentsLoading(false);
      }
    );
    return () => unsub?.();
  }, [isOpen, activeTab, selectedModGameId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const unsubReports = subscribeToGameReports(
      (list) => setReports(list),
      () => {}
    );
    const unsubRequests = subscribeToGameRequests(
      (list) => setRequests(list),
      () => {}
    );
    return () => {
      unsubReports?.();
      unsubRequests?.();
    };
  }, [isOpen]);

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'open').length,
    [reports]
  );
  const pendingRequestsCount = useMemo(
    () => requests.filter((r) => r.status === 'pending').length,
    [requests]
  );

  const filteredActiveGames = useMemo(() => {
    const q = gameSearch.trim().toLowerCase();
    const list = q
      ? activeGames.filter(
          (g) =>
            g.title.toLowerCase().includes(q) ||
            (g.category || '').toLowerCase().includes(q) ||
            g.id.toLowerCase().includes(q)
        )
      : activeGames;
    return [...list].sort((a, b) => a.title.localeCompare(b.title));
  }, [activeGames, gameSearch]);

  const totalStats = useMemo(() => {
    let likes = 0;
    let dislikes = 0;
    let comments = 0;
    Object.values(gameStatsMap || {}).forEach((st) => {
      likes += st?.likesCount || 0;
      dislikes += st?.dislikesCount || 0;
      comments += st?.commentsCount || 0;
    });
    return { likes, dislikes, comments };
  }, [gameStatsMap]);

  const handleSaveMaintenance = async (e) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);
    try {
      await onUpdateSiteConfig?.({
        maintenanceEnabled,
        maintenanceTitle,
        maintenanceMessage,
      });
      setBanner({
        type: 'success',
        text: maintenanceEnabled
          ? 'Maintenance Mode enabled. Regular visitors now see the maintenance notice while you keep full access.'
          : 'Site is live again for all players.',
      });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not update maintenance settings.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAnnouncement = async (e) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);
    try {
      await onUpdateSiteConfig?.({
        announcementActive,
        announcementTone,
        announcementText,
      });
      setBanner({
        type: 'success',
        text: announcementActive
          ? 'Global announcement banner updated live across the site.'
          : 'Announcement banner hidden.',
      });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not update announcement.' });
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePin = (gameId) => {
    setPinnedIds((prev) => {
      if (prev.includes(gameId)) return prev.filter((id) => id !== gameId);
      if (prev.length >= 5) return [...prev.slice(1), gameId];
      return [...prev, gameId];
    });
  };

  const handleSavePins = async () => {
    setBusy(true);
    setBanner(null);
    try {
      await onUpdateSiteConfig?.({ pinnedGameIds: pinnedIds });
      setBanner({ type: 'success', text: 'Spotlight pinned games saved cleanly.' });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not save Spotlight pins.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateGame = async (e) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);
    try {
      const added = await onAddGame?.(gameForm);
      setGameForm({
        title: '',
        category: 'Arcade',
        players: '1 Player',
        difficulty: 'Arcade',
        description: '',
        gameUrl: '',
        thumbnail: '',
        tip: '',
        note: '',
        imageFit: 'cover',
        featured: false,
      });
      setShowAddForm(false);
      setBanner({
        type: 'success',
        text: `"${added?.title || 'New game'}" added permanently to the site catalog for all players.`,
      });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not add game.' });
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmRemove = async (game) => {
    setBusy(true);
    setBanner(null);
    try {
      await onRemoveGame?.(game);
      setConfirmRemoveId(null);
      setBanner({
        type: 'success',
        text: `Removed "${game.title}" from the catalog. You can undo this anytime below.`,
      });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not remove game.' });
    } finally {
      setBusy(false);
    }
  };

  const handleRestore = async (entry) => {
    setBusy(true);
    setBanner(null);
    try {
      await onRestoreGame?.(entry.gameId);
      setBanner({ type: 'success', text: `Restored "${entry.title || entry.gameId}" back to the catalog.` });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not restore game.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateNews = async (e) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);
    try {
      const items = newsItemsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      await onPublishNewsPost?.({
        title: newsTitle,
        area: newsArea,
        summary: newsSummary,
        items,
      });
      setNewsTitle('');
      setNewsSummary('');
      setNewsItemsText('');
      setBanner({ type: 'success', text: 'News update published live to Misc. -> News & Updates!' });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not publish news update.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteModComment = async (commentId) => {
    if (!selectedModGameId) return;
    setBusy(true);
    setBanner(null);
    try {
      const nextStats = await deleteGameComment(selectedModGameId, commentId);
      if (nextStats) onStatsChange?.(selectedModGameId, nextStats);
      setBanner({ type: 'success', text: 'Comment removed by owner moderation.' });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not delete comment.' });
    } finally {
      setBusy(false);
    }
  };

  const handleToggleReportStatus = async (report) => {
    setBusy(true);
    setBanner(null);
    try {
      const next = report.status === 'open' ? 'resolved' : 'open';
      await adminUpdateReportStatus(report.id, next);
      setBanner({
        type: 'success',
        text: `Report for "${report.gameTitle}" marked ${next}.`,
      });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not update report status.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteReport = async (reportId) => {
    setBusy(true);
    setBanner(null);
    try {
      await adminDeleteGameReport(reportId);
      setBanner({ type: 'success', text: 'Report deleted.' });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not delete report.' });
    } finally {
      setBusy(false);
    }
  };

  const handleApproveRequest = async (req) => {
    setBusy(true);
    setBanner(null);
    try {
      if (req.gameUrl && req.gameUrl.trim()) {
        await onAddGame?.({
          title: req.title,
          category: req.category || 'Arcade',
          players: '1 Player',
          difficulty: 'Arcade',
          description: req.notes || `Requested by ${req.requesterName || 'a player'}.`,
          gameUrl: req.gameUrl.trim(),
          thumbnail: req.thumbnail || '',
          imageFit: 'cover',
          featured: false,
        });
        await adminUpdateRequestStatus(req.id, 'approved');
        setBanner({
          type: 'success',
          text: `Approved & added "${req.title}" straight to the catalog!`,
        });
      } else {
        setGameForm((f) => ({
          ...f,
          title: req.title || '',
          category: req.category || 'Arcade',
          thumbnail: req.thumbnail || '',
          description: req.notes || '',
          gameUrl: '',
        }));
        setShowAddForm(true);
        setActiveTab('games');
        await adminUpdateRequestStatus(req.id, 'approved');
        setBanner({
          type: 'success',
          text: `Marked "${req.title}" approved and pre-filled the Add Game form — just paste the embed URL.`,
        });
      }
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not approve game request.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDismissRequest = async (reqId) => {
    setBusy(true);
    setBanner(null);
    try {
      await adminUpdateRequestStatus(reqId, 'dismissed');
      setBanner({ type: 'success', text: 'Request dismissed.' });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not dismiss request.' });
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRequest = async (reqId) => {
    setBusy(true);
    setBanner(null);
    try {
      await adminDeleteGameRequest(reqId);
      setBanner({ type: 'success', text: 'Request deleted.' });
    } catch (err) {
      setBanner({ type: 'error', text: err?.message || 'Could not delete request.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="admin-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-panel-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-5xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-amber-500/35 shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0">
                  <Crown className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2
                      id="admin-panel-title"
                      className="font-display text-lg font-bold text-slate-900 dark:text-white truncate"
                    >
                      Recess Arcade Owner Admin Panel
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wider shrink-0">
                      Owner Verified
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Global site controls, persistent catalog management, announcements, news &amp; moderation.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close admin panel"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body with side rail */}
            <div className="flex flex-1 min-h-0 overflow-hidden flex-col md:flex-row">
              <aside className="flex md:flex-col gap-1 p-2.5 md:w-56 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 overflow-x-auto no-scrollbar">
                {ADMIN_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id);
                        setBanner(null);
                      }}
                      className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap shrink-0 text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-slate-950'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="flex-1">{tab.label}</span>
                      {tab.id === 'reports' && openReportsCount > 0 && (
                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${active ? 'bg-slate-950/20 text-slate-950' : 'bg-rose-500 text-white'}`}>
                          {openReportsCount}
                        </span>
                      )}
                      {tab.id === 'requests' && pendingRequestsCount > 0 && (
                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${active ? 'bg-slate-950/20 text-slate-950' : 'bg-cyan-500 text-slate-950'}`}>
                          {pendingRequestsCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </aside>

              <div className="flex-1 p-6 overflow-y-auto space-y-5">
                {banner && (
                  <div
                    role="status"
                    className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs font-semibold ${
                      banner.type === 'error'
                        ? 'bg-rose-50 dark:bg-rose-950/45 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-200'
                        : 'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    }`}
                  >
                    {banner.type === 'error' ? (
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{banner.text}</span>
                  </div>
                )}

                {activeTab === 'maintenance' && (
                  <form onSubmit={handleSaveMaintenance} className="space-y-5">
                    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            Temporary Site Disable (Maintenance Mode)
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Regular visitors see a maintenance screen. Your owner account keeps full access to browse and open Admin Panel.
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={maintenanceEnabled}
                          onClick={() => setMaintenanceEnabled((v) => !v)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                            maintenanceEnabled
                              ? 'bg-rose-600 text-white'
                              : 'bg-emerald-500 text-slate-950'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{maintenanceEnabled ? 'Maintenance: ON (Site Disabled)' : 'Site Status: LIVE'}</span>
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Maintenance Headline
                        </label>
                        <input
                          type="text"
                          value={maintenanceTitle}
                          onChange={(e) => setMaintenanceTitle(e.target.value)}
                          maxLength={120}
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Visitor Notice Message
                        </label>
                        <textarea
                          rows={3}
                          value={maintenanceMessage}
                          onChange={(e) => setMaintenanceMessage(e.target.value)}
                          maxLength={600}
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold cursor-pointer disabled:opacity-50"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>{busy ? 'Saving...' : 'Save Site Status'}</span>
                    </button>
                  </form>
                )}

                {activeTab === 'announcement' && (
                  <form onSubmit={handleSaveAnnouncement} className="space-y-5">
                    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                            Global Top Announcement Banner
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Broadcast a live banner visible to all visitors across the arcade.
                          </p>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={announcementActive}
                          onClick={() => setAnnouncementActive((v) => !v)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                            announcementActive
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {announcementActive ? 'Banner: VISIBLE' : 'Banner: HIDDEN'}
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Banner Style
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {ANNOUNCEMENT_TONES.map((tone) => (
                            <button
                              key={tone.id}
                              type="button"
                              onClick={() => setAnnouncementTone(tone.id)}
                              className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                                announcementTone === tone.id
                                  ? 'accent-soft-box'
                                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {tone.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Announcement Text
                        </label>
                        <textarea
                          rows={2}
                          value={announcementText}
                          onChange={(e) => setAnnouncementText(e.target.value)}
                          maxLength={320}
                          placeholder="New games added this week! Check out the Spotlight."
                          className="w-full px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[42px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold cursor-pointer disabled:opacity-50"
                    >
                      <Megaphone className="w-4 h-4" aria-hidden="true" />
                      <span>{busy ? 'Publishing...' : 'Save Announcement'}</span>
                    </button>
                  </form>
                )}

                {activeTab === 'games' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Manage Catalog Games ({activeGames.length} Active)
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Added games persist globally in Firestore. Removed games require confirmation and can always be undone.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAddForm((v) => !v)}
                        className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4" aria-hidden="true" />
                        <span>{showAddForm ? 'Hide Add Form' : 'Add New Game'}</span>
                      </button>
                    </div>

                    {showAddForm && (
                      <form
                        onSubmit={handleCreateGame}
                        className="p-5 rounded-2xl border border-emerald-500/35 bg-emerald-50/40 dark:bg-emerald-950/20 space-y-3.5"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Game Title *
                            </label>
                            <input
                              type="text"
                              required
                              value={gameForm.title}
                              onChange={(e) => setGameForm((f) => ({ ...f, title: e.target.value }))}
                              placeholder="Slope Neon"
                              className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Category
                            </label>
                            <input
                              type="text"
                              value={gameForm.category}
                              onChange={(e) => setGameForm((f) => ({ ...f, category: e.target.value }))}
                              placeholder="Arcade"
                              className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Game Embed URL or Launcher Path *
                            </label>
                            <input
                              type="text"
                              required
                              value={gameForm.gameUrl}
                              onChange={(e) => setGameForm((f) => ({ ...f, gameUrl: e.target.value }))}
                              placeholder="https://example.com/game/index.html or /games/mygame.html"
                              className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Thumbnail Image URL
                            </label>
                            <input
                              type="text"
                              value={gameForm.thumbnail}
                              onChange={(e) => setGameForm((f) => ({ ...f, thumbnail: e.target.value }))}
                              placeholder="https://..."
                              className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                Players
                              </label>
                              <input
                                type="text"
                                value={gameForm.players}
                                onChange={(e) => setGameForm((f) => ({ ...f, players: e.target.value }))}
                                className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                Difficulty
                              </label>
                              <input
                                type="text"
                                value={gameForm.difficulty}
                                onChange={(e) => setGameForm((f) => ({ ...f, difficulty: e.target.value }))}
                                className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                              />
                            </div>
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                              Description
                            </label>
                            <textarea
                              rows={2}
                              value={gameForm.description}
                              onChange={(e) => setGameForm((f) => ({ ...f, description: e.target.value }))}
                              placeholder="Short summary for catalog cards..."
                              className="w-full px-3 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                            />
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={gameForm.featured}
                              onChange={(e) => setGameForm((f) => ({ ...f, featured: e.target.checked }))}
                            />
                            <span>Mark as Featured Spotlight</span>
                          </label>

                          <button
                            type="submit"
                            disabled={busy}
                            className="px-5 py-2 min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-50"
                          >
                            {busy ? 'Adding...' : 'Publish Game to Site'}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Search Active Games */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={gameSearch}
                        onChange={(e) => setGameSearch(e.target.value)}
                        placeholder="Filter catalog games to remove..."
                        className="w-full pl-9 pr-4 py-2 min-h-[40px] text-sm rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700"
                      />
                    </div>

                    <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-[300px] overflow-y-auto">
                      {filteredActiveGames.map((game) => {
                        const confirming = confirmRemoveId === game.id;
                        return (
                          <div
                            key={game.id}
                            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-slate-950/70"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                  {game.title}
                                </span>
                                {game.isCustomAdminGame && (
                                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold">
                                    Custom
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                {game.category} · {game.id}
                              </div>
                            </div>

                            {confirming ? (
                              <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                                  Remove?
                                </span>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => handleConfirmRemove(game)}
                                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                                >
                                  Confirm Remove
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveId(null)}
                                  className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(game.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-bold cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Undo Removed Games Archive */}
                    <div className="space-y-2.5 pt-2">
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        Removed Games — Undo / Restore ({removedGames.length})
                      </h4>
                      {removedGames.length === 0 ? (
                        <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                          No removed games right now. Any removed game stays listed here so you can undo anytime.
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                          {removedGames.map((entry) => (
                            <div
                              key={entry.gameId}
                              className="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-50 dark:bg-slate-950"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {entry.title || entry.gameId}
                                </div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                  {entry.category || 'Arcade'}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleRestore(entry)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer shrink-0"
                              >
                                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Undo Remove</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'reports' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Broken Game &amp; Mirror Reports ({openReportsCount} Open)
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Review issues reported by players, mark fixed items resolved, or remove spam.
                      </p>
                    </div>

                    {reports.length === 0 ? (
                      <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
                        No game reports right now. Everything looks healthy!
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {reports.map((rep) => (
                          <div
                            key={rep.id}
                            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                  {rep.gameTitle}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                    rep.status === 'open'
                                      ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  }`}
                                >
                                  {rep.status}
                                </span>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  {rep.reason}
                                </span>
                              </div>
                              {rep.note && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 break-words">
                                  {rep.note}
                                </p>
                              )}
                              <div className="text-[11px] text-slate-400">
                                Reported by {rep.reporterName || 'Player'}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleToggleReportStatus(rep)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                                  rep.status === 'open'
                                    ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                                }`}
                              >
                                {rep.status === 'open' ? 'Mark Resolved' : 'Reopen'}
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteReport(rep.id)}
                                aria-label={`Delete report for ${rep.gameTitle}`}
                                className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'requests' && (
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Player Game Requests ({pendingRequestsCount} Pending)
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        One-click approve adds requests with embed links straight to the catalog. Requests without links pre-fill the Add Game form.
                      </p>
                    </div>

                    {requests.length === 0 ? (
                      <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
                        No game requests yet.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {requests.map((req) => (
                          <div
                            key={req.id}
                            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                          >
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-slate-900 dark:text-white">
                                  {req.title}
                                </span>
                                <span className="text-[11px] font-semibold accent-fg">
                                  {req.category || 'Arcade'}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                    req.status === 'pending'
                                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                                      : req.status === 'approved'
                                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                  }`}
                                >
                                  {req.status}
                                </span>
                              </div>
                              {req.gameUrl && (
                                <div className="text-[11px] text-slate-500 truncate max-w-md">
                                  URL: {req.gameUrl}
                                </div>
                              )}
                              {req.notes && (
                                <p className="text-xs text-slate-600 dark:text-slate-300 break-words">
                                  {req.notes}
                                </p>
                              )}
                              <div className="text-[11px] text-slate-400">
                                Requested by {req.requesterName || 'Player'}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {req.status === 'pending' && (
                                <>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleApproveRequest(req)}
                                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                                  >
                                    {req.gameUrl ? 'Approve & Add Game' : 'Approve & Fill Form'}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => handleDismissRequest(req.id)}
                                    className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                                  >
                                    Dismiss
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteRequest(req.id)}
                                aria-label={`Delete request for ${req.title}`}
                                className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'spotlight' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                          Pin Featured Spotlight Games ({pinnedIds.length}/5)
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Choose up to 5 games to feature on the main Catalog Spotlight slider.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleSavePins}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        <Pin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{busy ? 'Saving...' : 'Save Pins'}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
                      {[...activeGames]
                        .sort((a, b) => a.title.localeCompare(b.title))
                        .map((game) => {
                          const pinIdx = pinnedIds.indexOf(game.id);
                          const isPinned = pinIdx !== -1;
                          return (
                            <button
                              key={game.id}
                              type="button"
                              onClick={() => handleTogglePin(game.id)}
                              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left text-xs font-semibold cursor-pointer ${
                                isPinned
                                  ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-300'
                                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              <span className="truncate">{game.title}</span>
                              {isPinned && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-bold shrink-0">
                                  #{pinIdx + 1}
                                </span>
                              )}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                {activeTab === 'news' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleCreateNews}
                      className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-3.5"
                    >
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Publish News &amp; Update Entry
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          required
                          value={newsTitle}
                          onChange={(e) => setNewsTitle(e.target.value)}
                          placeholder="Update Title"
                          className="sm:col-span-2 px-3.5 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                        />
                        <input
                          type="text"
                          value={newsArea}
                          onChange={(e) => setNewsArea(e.target.value)}
                          placeholder="Category (e.g. Catalog)"
                          className="px-3.5 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                        />
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={newsSummary}
                        onChange={(e) => setNewsSummary(e.target.value)}
                        placeholder="Short summary..."
                        className="w-full px-3.5 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                      />
                      <textarea
                        rows={3}
                        value={newsItemsText}
                        onChange={(e) => setNewsItemsText(e.target.value)}
                        placeholder="Optional bullet points (one per line)"
                        className="w-full px-3.5 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-2 px-5 py-2 min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        <span>{busy ? 'Publishing...' : 'Publish News Post'}</span>
                      </button>
                    </form>

                    <div className="space-y-2.5">
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        Owner Published News ({customNewsPosts.length})
                      </h4>
                      {customNewsPosts.length === 0 ? (
                        <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                          No custom news posts published yet.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {customNewsPosts.map((post) => (
                            <div
                              key={post.id}
                              className="flex items-start justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-semibold accent-fg">
                                  {post.date} · {post.area}
                                </div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white">
                                  {post.title}
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                  {post.summary}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => onDeleteNewsPost?.(post.id)}
                                className="p-2 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                                aria-label={`Delete ${post.title}`}
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'community' && (
                  <div className="space-y-6">
                    {/* Live Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] text-slate-500">Players</div>
                        <div className="font-display text-xl font-bold tabular-nums">
                          {handlesLoading ? '...' : handles.length}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] text-slate-500">Active Games</div>
                        <div className="font-display text-xl font-bold tabular-nums">
                          {activeGames.length}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] text-slate-500">Removed</div>
                        <div className="font-display text-xl font-bold tabular-nums">
                          {removedGames.length}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] text-emerald-500">Total Likes</div>
                        <div className="font-display text-xl font-bold tabular-nums text-emerald-500">
                          {totalStats.likes}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] text-rose-500">Total Dislikes</div>
                        <div className="font-display text-xl font-bold tabular-nums text-rose-500">
                          {totalStats.dislikes}
                        </div>
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                        <div className="text-[11px] text-cyan-500">Comments</div>
                        <div className="font-display text-xl font-bold tabular-nums text-cyan-500">
                          {totalStats.comments}
                        </div>
                      </div>
                    </div>

                    {/* Registered Handles */}
                    <div className="space-y-2">
                      <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        Registered Recess Arcade Handles
                      </h4>
                      <div className="flex flex-wrap gap-1.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 max-h-36 overflow-y-auto">
                        {handlesLoading ? (
                          <span className="text-xs text-slate-500">Loading player list...</span>
                        ) : handles.length === 0 ? (
                          <span className="text-xs text-slate-500">No handles registered yet.</span>
                        ) : (
                          handles.map((h) => (
                            <span
                              key={h.handleKey || h.username}
                              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                            >
                              {h.username}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Comment Moderation */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 accent-fg" aria-hidden="true" />
                          <span>Comment Moderation</span>
                        </h4>

                        <select
                          value={selectedModGameId}
                          onChange={(e) => setSelectedModGameId(e.target.value)}
                          aria-label="Select game for comment moderation"
                          className="px-3 py-2 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 max-w-xs"
                        >
                          {[...activeGames]
                            .sort((a, b) => a.title.localeCompare(b.title))
                            .map((g) => (
                              <option key={g.id} value={g.id}>
                                {g.title} ({gameStatsMap[g.id]?.commentsCount || 0})
                              </option>
                            ))}
                        </select>
                      </div>

                      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                        {modCommentsLoading ? (
                          <div className="p-4 text-xs text-slate-500">Loading comments...</div>
                        ) : modComments.length === 0 ? (
                          <div className="p-4 text-xs text-slate-500">
                            No comments found for this game.
                          </div>
                        ) : (
                          modComments.map((c) => (
                            <div
                              key={c.id}
                              className="flex items-start justify-between gap-3 px-4 py-3 bg-white dark:bg-slate-950"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                  {c.authorName || 'Player'}
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 break-words">
                                  {c.text}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleDeleteModComment(c.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Delete</span>
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
