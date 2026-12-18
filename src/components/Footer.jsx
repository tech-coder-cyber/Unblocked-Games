import { MonitorDown, ShieldCheck, UserCircle2 } from 'lucide-react';
import recessLogo from '../assets/images/recess_arcade_logo_1797455966411.jpg';

export default function Footer({
  isDesktopMode = false,
  userProfile = null,
  onOpenLegal,
  onOpenDesktopApp,
  onOpenAccount,
}) {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/75 dark:bg-slate-950/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2.5">
          <img
            src={recessLogo}
            alt="Recess Arcade"
            referrerPolicy="no-referrer"
            className="w-6 h-6 rounded-md object-cover border border-slate-200 dark:border-white/15 shrink-0"
          />
          <span className="font-display font-semibold text-slate-800 dark:text-slate-200">
            Recess Arcade
          </span>
          {isDesktopMode && (
            <span className="text-[11px] font-medium accent-fg">
              <span className="md:hidden">· Mobile Version</span>
              <span className="hidden md:inline">· Desktop Edition</span>
            </span>
          )}
        </div>

        <nav aria-label="Legal and platform links" className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => onOpenLegal?.('privacy')}
            className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Privacy Policy</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal?.('terms')}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Terms &amp; Conditions
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal?.('cookies')}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Cookies &amp; Storage
          </button>
          <button
            type="button"
            onClick={() => onOpenLegal?.('community')}
            className="hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
          >
            Acceptable Use &amp; DMCA
          </button>
          <button
            type="button"
            onClick={() => onOpenDesktopApp?.()}
            className="inline-flex items-center gap-1 font-semibold accent-fg hover:underline cursor-pointer"
          >
            <MonitorDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="md:hidden">Mobile Version</span>
            <span className="hidden md:inline">Desktop App</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAccount?.()}
            className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
          >
            <UserCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{userProfile?.username || 'Account'}</span>
          </button>
        </nav>
      </div>
    </footer>
  );
}
