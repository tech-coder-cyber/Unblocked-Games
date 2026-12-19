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
        className="w-full h-full object-cover"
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
      className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-10 pb-16 space-y-6 sm:space-y-8"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5 accent-fg" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Apps
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Social, AI, study, creative, and entertainment apps launched through now.gg, CloudMoon, and proxy backups.
            </p>
          </div>
        </div>

        {onBackToCatalog && (
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to All Games</span>
          </button>
        )}
      </div>

      {/* Featured App Spotlight */}
      {highlighted && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 accent-border-panel p-5 sm:p-7 text-white card-cinema"
        >
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <AppIcon src={highlighted.thumbnail} title={highlighted.title} sizeClass="w-16 h-16 sm:w-20 sm:h-20" />
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-cyan-300 uppercase tracking-wider">
                  Featured App · {highlighted.difficulty || 'Cloud App'}
                </div>
                <h2 className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-white truncate">
                  {highlighted.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-300 max-w-2xl line-clamp-2">
                  {highlighted.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(highlighted.id)}
                  aria-label={favorites.includes(highlighted.id) ? `Remove ${highlighted.title} from favorites` : `Save ${highlighted.title} to favorites`}
                  className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border transition-colors cursor-pointer ${
                    favorites.includes(highlighted.id)
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                      : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/15'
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
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Open {highlighted.title}</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Search & Source Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter apps by launcher source"
          className="inline-flex flex-wrap items-center gap-1.5"
        >
          {sourceOptions.map((opt) => {
            const active = sourceFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSourceFilter(opt.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'accent-soft-box border-cyan-500/50'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search apps..."
            aria-label="Search apps"
            className="w-full pl-9 pr-8 py-2 min-h-[40px] text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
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
        <div className="py-14 px-6 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-50">
            No matching apps found
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Try clearing your search or switching back to all app sources.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSourceFilter('all');
            }}
            className="mt-4 px-4 py-2 min-h-[40px] rounded-xl accent-solid-btn text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredApps.map((app) => {
            const isFav = favorites.includes(app.id);
            return (
              <motion.article
                key={app.id}
                whileHover={reducedMotion ? undefined : { y: -3 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 dark:hover:border-cyan-400/50 card-cinema transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <AppIcon src={app.thumbnail} title={app.title} sizeClass="w-12 h-12" />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50 truncate">
                          {app.title}
                        </h3>
                        <p className="text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                          {app.difficulty || 'Social App'}
                        </p>
                      </div>
                    </div>

                    {onToggleFavorite && (
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(app.id)}
                        aria-label={isFav ? `Remove ${app.title} from favorites` : `Save ${app.title} to favorites`}
                        className={`p-2 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                          isFav
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-500 dark:text-amber-300'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                        }`}
                      >
                        <Star className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                    {app.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {app.players || 'Social App'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectApp?.(app)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-xl accent-solid-btn text-xs font-bold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Open App</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </section>
  );
}
