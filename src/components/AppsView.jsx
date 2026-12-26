import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Play, Search, Smartphone, Star, X } from 'lucide-react';

function AppIcon({ src, title, sizeClass = 'w-12 h-12' }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${sizeClass} rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center shrink-0`}
      >
        <Smartphone className="w-5 h-5 text-cyan-400" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-white/15 shrink-0`}
    >
      <img
        src={src}
        alt={title}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-contain p-0.5"
      />
    </div>
  );
}

export default function AppsView({
  apps = [],
  favorites = [],
  selectedAppId = null,
  reducedMotion = false,
  onSelectApp,
  onToggleFavorite,
  onBackToCatalog,
}) {
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all'); // 'all' | 'now.gg' | 'cloudmoon' | 'proxy'

  const filteredApps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps
      .filter((app) => {
        if (sourceFilter === 'now.gg' && !String(app.difficulty || '').toLowerCase().includes('now.gg')) {
          return false;
        }
        if (sourceFilter === 'cloudmoon' && !String(app.difficulty || '').toLowerCase().includes('cloudmoon')) {
          return false;
        }
        if (sourceFilter === 'proxy' && !String(app.difficulty || '').toLowerCase().includes('proxy')) {
          return false;
        }
        if (!q) return true;
        return (
          String(app.title || '').toLowerCase().includes(q) ||
          String(app.description || '').toLowerCase().includes(q) ||
          String(app.difficulty || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [apps, search, sourceFilter]);

  const highlighted =
    (selectedAppId && apps.find((a) => a.id === selectedAppId)) ||
    filteredApps[0] ||
    apps[0] ||
    null;

  const sourceOptions = [
    { id: 'all', label: `All (${apps.length})` },
    { id: 'now.gg', label: 'now.gg' },
    { id: 'cloudmoon', label: 'CloudMoon' },
    { id: 'proxy', label: 'Web Proxy' },
  ];

  return (
    <section
      aria-label="Apps"
      className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 pb-16 space-y-5 sm:space-y-6"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-3 pb-3.5 border-b border-slate-200/80 dark:border-white/8">
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Apps
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Social, AI, study, creative, and media apps streamed through now.gg, CloudMoon, and proxy backups.
          </p>
        </div>

        {onBackToCatalog && (
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Games</span>
          </button>
        )}
      </div>

      {/* Featured App Showcase */}
      {highlighted && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-2xl bg-slate-950 border border-white/10 p-5 sm:p-6 text-white card-cinema"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.14),transparent_62%)] pointer-events-none"
          />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <AppIcon src={highlighted.thumbnail} title={highlighted.title} sizeClass="w-14 h-14 sm:w-16 sm:h-16" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-cyan-300">
                  Featured · {highlighted.difficulty || 'Cloud App'}
                </p>
                <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-white truncate">
                  {highlighted.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-300/90 max-w-2xl line-clamp-2">
                  {highlighted.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(highlighted.id)}
                  aria-label={favorites.includes(highlighted.id) ? `Remove ${highlighted.title} from favorites` : `Save ${highlighted.title} to favorites`}
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer ${
                    favorites.includes(highlighted.id)
                      ? 'bg-amber-500 border-amber-300/60 text-slate-950'
                      : 'bg-white/8 border-white/12 text-slate-200 hover:bg-white/14'
                  }`}
                >
                  <Star
                    className={`w-4 h-4 ${favorites.includes(highlighted.id) ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectApp?.(highlighted)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[40px] rounded-lg accent-solid-btn text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Open {highlighted.title}</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Search & Segmented Source Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter apps by launcher source"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 self-start overflow-x-auto max-w-full"
        >
          {sourceOptions.map((opt) => {
            const active = sourceFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSourceFilter(opt.id)}
                aria-pressed={active}
                className={`relative px-3 py-1.5 min-h-[32px] rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="apps-source-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-white dark:bg-slate-800 shadow-xs"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search apps..."
            aria-label="Search apps"
            className="w-full pl-8 pr-8 py-1.5 min-h-[38px] text-xs sm:text-sm rounded-lg bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/60"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear app search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* App Cards Grid */}
      {filteredApps.length === 0 ? (
        <div className="py-12 px-6 text-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900/70">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
            No matching apps found
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Try clearing your search or switching back to all sources.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSourceFilter('all');
            }}
            className="mt-4 px-4 py-2 min-h-[38px] rounded-lg accent-solid-btn text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
          {filteredApps.map((app) => {
            const isFav = favorites.includes(app.id);
            return (
              <motion.article
                key={app.id}
                whileHover={reducedMotion ? undefined : { y: -2.5 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="group flex flex-col justify-between p-4 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-white/8 hover:border-slate-300 dark:hover:border-white/20 card-cinema transition-colors"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSelectApp?.(app)}
                    className="flex items-center gap-3 min-w-0 text-left cursor-pointer flex-1"
                  >
                    <AppIcon src={app.thumbnail} title={app.title} sizeClass="w-11 h-11" />
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors truncate">
                        {app.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        <span className="accent-fg font-medium">{app.difficulty || 'Cloud'}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{app.players || 'App'}</span>
                      </p>
                    </div>
                  </button>

                  {onToggleFavorite && (
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(app.id)}
                      aria-label={isFav ? `Remove ${app.title} from favorites` : `Save ${app.title} to favorites`}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                        isFav
                          ? 'text-amber-500 dark:text-amber-300'
                          : 'text-slate-400 hover:text-amber-500'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2 flex-1">
                  {app.description}
                </p>

                <button
                  type="button"
                  onClick={() => onSelectApp?.(app)}
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[34px] rounded-lg bg-slate-100 dark:bg-white/6 hover:bg-cyan-500 hover:text-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer"
                >
                  <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>Open</span>
                </button>
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}
