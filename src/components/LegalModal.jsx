import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Cookie,
  FileText,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import recessLogo from '../assets/images/recess_arcade_logo_1797455966411.jpg';
import { LEGAL_SECTIONS, LEGAL_VERSION } from '../utils/legal.js';

const TAB_ICONS = {
  terms: Scale,
  privacy: ShieldCheck,
  cookies: Cookie,
  community: FileText,
};

export default function LegalModal({
  isOpen,
  mode = 'viewer', // 'gate' | 'viewer'
  initialTab = 'terms',
  acceptedRecord = null,
  onAccept,
  onClose,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [agreedChecked, setAgreedChecked] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab || 'terms');
      if (mode === 'gate') {
        setAgreedChecked(false);
      }
    }
  }, [isOpen, initialTab, mode]);

  useEffect(() => {
    if (!isOpen || mode === 'gate') return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, mode, onClose]);

  const currentSection =
    LEGAL_SECTIONS.find((s) => s.id === activeTab) || LEGAL_SECTIONS[0];

  const isGate = mode === 'gate';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key={`legal-${mode}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={(e) => {
            if (!isGate && e.target === e.currentTarget) {
              onClose?.();
            }
          }}
          className={`fixed inset-0 z-[70] flex items-center justify-center p-4 ${
            isGate ? 'bg-slate-950/92 backdrop-blur-md' : 'bg-slate-950/75 backdrop-blur-xs'
          }`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/15 accent-border-panel shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/75 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={recessLogo}
                  alt="Recess Arcade"
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-xl object-cover border border-slate-200 dark:border-white/15 shrink-0"
                />
                <div className="min-w-0">
                  <h2
                    id="legal-modal-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 truncate"
                  >
                    {isGate ? 'Welcome to Recess Arcade — Terms & Privacy' : 'Recess Arcade Legal & Policies'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {isGate
                      ? 'Please review and agree to continue. Once accepted, this notice will not appear again.'
                      : `Policy version ${LEGAL_VERSION}`}
                  </p>
                </div>
              </div>

              {!isGate && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close legal modal"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Policy Section Tabs */}
            <div
              role="tablist"
              aria-label="Policy documents"
              className="no-scrollbar px-6 pt-3 pb-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 overflow-x-auto bg-white dark:bg-slate-900 shrink-0"
            >
              {LEGAL_SECTIONS.map((sec) => {
                const Icon = TAB_ICONS[sec.id] || FileText;
                const selected = activeTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(sec.id)}
                    className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'text-[var(--accent-solid-text)]'
                        : 'bg-slate-100 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId={`legal-tab-${mode}`}
                        transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                        className="absolute inset-0 rounded-xl accent-solid-btn"
                      />
                    )}
                    <Icon className="relative z-10 w-3.5 h-3.5" aria-hidden="true" />
                    <span className="relative z-10">{sec.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Policy Document Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-5 bg-white dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  {currentSection.title}
                </h3>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {currentSection.updated}
                </span>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {currentSection.intro}
              </p>

              <div className="space-y-4">
                {currentSection.blocks.map((block) => (
                  <div
                    key={block.heading}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200/80 dark:border-slate-800"
                  >
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                      {block.heading}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {block.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer / Gate Agreement Action */}
            {isGate ? (
              <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/90 space-y-3.5 shrink-0">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreedChecked}
                    onChange={(e) => setAgreedChecked(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 dark:border-slate-600 accent-cyan-500 cursor-pointer shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-snug">
                    I have read and agree to Recess Arcade&apos;s{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('terms')}
                      className="font-semibold accent-fg hover:underline cursor-pointer"
                    >
                      Terms &amp; Conditions
                    </button>
                    ,{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('privacy')}
                      className="font-semibold accent-fg hover:underline cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    ,{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('cookies')}
                      className="font-semibold accent-fg hover:underline cursor-pointer"
                    >
                      Cookies &amp; Storage Policy
                    </button>
                    , and{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('community')}
                      className="font-semibold accent-fg hover:underline cursor-pointer"
                    >
                      Acceptable Use Policy
                    </button>
                    .
                  </span>
                </label>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Required to use Recess Arcade · Saved automatically once accepted
                  </span>
                  <motion.button
                    type="button"
                    whileTap={agreedChecked ? { scale: 0.97 } : undefined}
                    disabled={!agreedChecked}
                    onClick={onAccept}
                    className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] rounded-xl accent-solid-btn text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-lg"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>I Agree &amp; Enter Recess Arcade</span>
                  </motion.button>
                </div>
              </div>
            ) : (
              <div className="px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/90 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="inline-flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>
                    Accepted{' '}
                    {acceptedRecord?.acceptedAt
                      ? `on ${new Date(acceptedRecord.acceptedAt).toLocaleDateString()}`
                      : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 min-h-[38px] rounded-xl accent-solid-btn text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
