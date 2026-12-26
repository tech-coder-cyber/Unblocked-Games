import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Check,
  Coffee,
  Flame,
  Gamepad2,
  Globe,
  HardDriveDownload,
  MonitorDown,
  Music2,
  RefreshCw,
  Send,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UserCircle2,
  Zap,
  AlertCircle,
} from 'lucide-react';

const AI_STYLE_STORAGE_KEY = 'recess_ai_style_pref';

export const AI_STYLES = [
  {
    id: 'classic',
    label: 'Classic / Normal',
    badge: 'Clear & Direct',
    description: 'Regular, easy-to-read answers with zero slang.',
    sample: '"Click All Games in the menu, then tap any card to launch it."',
    greeting:
      'Hey! I’m your Recess Arcade guide. Ask me anything about finding games, using the proxy, keeping music playing, low graphics mode, accounts, or installing the app.',
    icon: Bot,
    accent: 'text-sky-500 dark:text-sky-400',
    tint: 'bg-sky-500/10 border-sky-500/25',
  },
  {
    id: 'slang',
    label: 'Slang / Gen-Z',
    badge: 'Gamer Lingo',
    description: 'Casual modern slang while keeping every step crystal clear.',
    sample: '"No cap, just hit All Games and tap any title—straight W."',
    greeting:
      'Yo, what’s good! Ask me anything about Recess Arcade and I’ll put you on fast—games, proxy, music, Low FPS mode, accounts, whatever you need. No cap.',
    icon: Flame,
    accent: 'text-fuchsia-500 dark:text-fuchsia-400',
    tint: 'bg-fuchsia-500/10 border-fuchsia-500/25',
  },
  {
    id: 'chill',
    label: 'Chill Buddy',
    badge: 'Laid-Back',
    description: 'Warm, relaxed vibe like a friend showing you around.',
    sample: '"Hey! Just hop over to All Games and pick whatever looks fun."',
    greeting:
      'Hey there, welcome in! Take your time—let me know what you’re looking for on Recess Arcade and I’ll walk you right to it.',
    icon: Coffee,
    accent: 'text-emerald-500 dark:text-emerald-400',
    tint: 'bg-emerald-500/10 border-emerald-500/25',
  },
  {
    id: 'concise',
    label: 'Speedrun / Concise',
    badge: 'Zero Fluff',
    description: 'Ultra-short bullet steps so you get answers fast.',
    sample: '"• Open Games → • Search title → • Tap Play."',
    greeting: 'AI Guide ready. Ask any site question for quick step-by-step answers.',
    icon: Zap,
    accent: 'text-amber-500 dark:text-amber-400',
    tint: 'bg-amber-500/10 border-amber-500/25',
  },
  {
    id: 'retro',
    label: 'Retro Arcade',
    badge: '8-Bit Guide',
    description: 'Classic arcade cabinet style with exact UI directions.',
    sample: '"Player One, select All Games and press Start to launch!"',
    greeting:
      'Welcome, Player One! Your pocket arcade manual is online. Drop a question about any menu, mode, or secret shortcut on Recess Arcade!',
    icon: Gamepad2,
    accent: 'text-indigo-500 dark:text-indigo-400',
    tint: 'bg-indigo-500/10 border-indigo-500/25',
  },
  {
    id: 'hype',
    label: 'Hype Coach',
    badge: 'High Energy',
    description: 'Upbeat gaming coach cheering you on every step.',
    sample: '"Let’s go! Jump into All Games and crush your next session!"',
    greeting:
      'Let’s gooo! Ready to explore every corner of Recess Arcade? Fire away with your question and I’ll guide you right to the win!',
    icon: Sparkles,
    accent: 'text-rose-500 dark:text-rose-400',
    tint: 'bg-rose-500/10 border-rose-500/25',
  },
];

const STARTER_PROMPTS = [
  'How do I navigate the site?',
  'How do I play Roblox?',
  'How do I keep music playing while gaming?',
  'How do I turn on Low Graphics 60 FPS mode?',
  'How do I install it as an app on Chromebook?',
  'How do I make an account without email?',
  'What is Tab Cloak and the Panic Key?',
];

function getSavedStyle() {
  try {
    const val = window.localStorage.getItem(AI_STYLE_STORAGE_KEY);
    return AI_STYLES.some((s) => s.id === val) ? val : null;
  } catch {
    return null;
  }
}

function saveStyle(styleId) {
  try {
    window.localStorage.setItem(AI_STYLE_STORAGE_KEY, styleId);
  } catch {
    // Ignore storage quota errors
  }
}

function renderInlineFormatting(text, keyPrefix) {
  // Safe React rendering for **bold** and `code` (no raw HTML injection)
  const tokens = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, idx) => {
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-bold text-slate-900 dark:text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 font-mono text-[12px] text-slate-900 dark:text-slate-100"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{tok}</span>;
  });
}

function FormattedReply({ text }) {
  const lines = String(text || '').split('\n');
  const blocks = [];
  let listItems = [];
  let listOrdered = false;

  const flushList = (key) => {
    if (!listItems.length) return;
    if (listOrdered) {
      blocks.push(
        <ol key={key} className="list-decimal list-inside space-y-1 pl-0.5">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInlineFormatting(item, `${key}-ol-${i}`)}
            </li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={key} className="list-disc list-inside space-y-1 pl-0.5">
          {listItems.map((item, i) => (
            <li key={i} className="leading-relaxed">
              {renderInlineFormatting(item, `${key}-ul-${i}`)}
            </li>
          ))}
        </ul>
      );
    }
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`list-${idx}`);
      return;
    }

    const headingMatch = line.match(/^#{1,4}\s+(.*)$/);
    const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
    const orderedMatch = line.match(/^\d+[.)]\s+(.*)$/);

    if (headingMatch) {
      flushList(`list-before-h-${idx}`);
      blocks.push(
        <p key={`h-${idx}`} className="font-display font-bold text-slate-900 dark:text-white pt-1">
          {renderInlineFormatting(headingMatch[1], `h-${idx}`)}
        </p>
      );
    } else if (bulletMatch) {
      if (listItems.length && listOrdered) flushList(`list-switch-${idx}`);
      listOrdered = false;
      listItems.push(bulletMatch[1]);
    } else if (orderedMatch) {
      if (listItems.length && !listOrdered) flushList(`list-switch-${idx}`);
      listOrdered = true;
      listItems.push(orderedMatch[1]);
    } else {
      flushList(`list-before-p-${idx}`);
      blocks.push(
        <p key={`p-${idx}`} className="leading-relaxed">
          {renderInlineFormatting(line, `p-${idx}`)}
        </p>
      );
    }
  });
  flushList('list-end');

  return <div className="space-y-2 text-sm">{blocks}</div>;
}

export default function SiteAiGuide({
  onChangeTab,
  onNavigate,
}) {
  const [savedStyleId, setSavedStyleId] = useState(() => getSavedStyle());
  const [pendingStyleId, setPendingStyleId] = useState(() => getSavedStyle() || 'classic');
  const [pickingStyle, setPickingStyle] = useState(() => !getSavedStyle());
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const scrollEndRef = useRef(null);
  const inputRef = useRef(null);

  const activeStyle = AI_STYLES.find((s) => s.id === savedStyleId) || AI_STYLES[0];
  const ActiveIcon = activeStyle.icon;

  // Seed initial welcome greeting when style is first selected or chat cleared
  useEffect(() => {
    if (savedStyleId && messages.length === 0) {
      const styleObj = AI_STYLES.find((s) => s.id === savedStyleId) || AI_STYLES[0];
      setMessages([
        {
          id: `welcome-${styleObj.id}`,
          role: 'assistant',
          text: styleObj.greeting,
          styleId: styleObj.id,
        },
      ]);
    }
  }, [savedStyleId, messages.length]);

  useEffect(() => {
    if (!pickingStyle) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading, pickingStyle]);

  const handleConfirmStyle = () => {
    const chosen = AI_STYLES.find((s) => s.id === pendingStyleId) || AI_STYLES[0];
    const changed = chosen.id !== savedStyleId;
    saveStyle(chosen.id);
    setSavedStyleId(chosen.id);
    setPickingStyle(false);
    setError('');
    if (changed || messages.length === 0) {
      setMessages((prev) => {
        if (prev.length === 0 || (prev.length === 1 && prev[0].id.startsWith('welcome-'))) {
          return [
            {
              id: `welcome-${chosen.id}-${Date.now()}`,
              role: 'assistant',
              text: chosen.greeting,
              styleId: chosen.id,
            },
          ];
        }
        return [
          ...prev,
          {
            id: `style-switch-${Date.now()}`,
            role: 'assistant',
            text: `Switched style to **${chosen.label}**! ${chosen.greeting}`,
            styleId: chosen.id,
          },
        ];
      });
    }
    window.setTimeout(() => inputRef.current?.focus(), 80);
  };

  const handleClearChat = () => {
    setError('');
    setMessages([
      {
        id: `welcome-${activeStyle.id}-${Date.now()}`,
        role: 'assistant',
        text: activeStyle.greeting,
        styleId: activeStyle.id,
      },
    ]);
  };

  const sendQuestion = async (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed || loading || !savedStyleId) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => !m.id.startsWith('welcome-') && !m.id.startsWith('style-switch-'))
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          style: savedStyleId,
          history: historyPayload,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error(
            'The AI Guide backend (/api/ai-guide) is not available on this host (404). It runs on the full Recess Arcade server, not static-only external links — use the Jump Straight To shortcuts on the right to navigate.'
          );
        }
        throw new Error(data?.error || `Request failed (${res.status})`);
      }
      if (!data?.reply) {
        throw new Error('Empty response from AI Guide.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          styleId: savedStyleId,
        },
      ]);
    } catch (err) {
      setError(err?.message || 'Could not reach the AI Guide. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  const quickShortcuts = [
    { label: 'All Games', icon: Gamepad2, action: () => onNavigate?.('catalog') },
    { label: 'Web Proxy', icon: Globe, action: () => onNavigate?.('proxy') },
    { label: 'Music Player', icon: Music2, action: () => onChangeTab?.('music') },
    { label: 'Apps', icon: HardDriveDownload, action: () => onNavigate?.('apps') },
    { label: 'Tab Cloak', icon: SlidersHorizontal, action: () => onChangeTab?.('tools') },
    { label: 'Install App', icon: MonitorDown, action: () => onNavigate?.('install') },
    { label: 'Account', icon: UserCircle2, action: () => onNavigate?.('account') },
    { label: 'Settings', icon: Settings2, action: () => onNavigate?.('settings') },
  ];

  // Step 1: Required Style Preference Gate before chatting
  if (pickingStyle || !savedStyleId) {
    return (
      <div className="p-4 sm:p-7 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl accent-soft-box border flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                Pick How Your AI Guide Talks
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Choose a style before starting your chat — go classic/normal, slang, chill, retro, or concise. You can change it anytime.
              </p>
            </div>
          </div>

          {savedStyleId && (
            <button
              type="button"
              onClick={() => setPickingStyle(false)}
              className="px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer self-start sm:self-auto"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4" role="radiogroup" aria-label="AI speaking style">
          {AI_STYLES.map((style) => {
            const Icon = style.icon;
            const selected = pendingStyleId === style.id;
            return (
              <motion.button
                key={style.id}
                type="button"
                role="radio"
                aria-checked={selected}
                whileTap={{ scale: 0.985 }}
                onClick={() => setPendingStyleId(style.id)}
                className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-2.5 ${
                  selected
                    ? 'bg-slate-50 dark:bg-slate-950 border-cyan-500 ring-2 ring-cyan-500/25 shadow-sm'
                    : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${style.tint} ${style.accent}`}>
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                      selected
                        ? 'bg-cyan-500 border-cyan-500 text-slate-950'
                        : 'border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {style.label}
                    </span>
                  </div>
                  <div className={`text-[11px] font-semibold mt-0.5 ${style.accent}`}>
                    {style.badge}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {style.description}
                  </p>
                </div>

                <div className="mt-auto pt-2.5 border-t border-slate-200/80 dark:border-slate-800/80 text-[11px] italic text-slate-500 dark:text-slate-400 leading-snug">
                  {style.sample}
                </div>
              </motion.button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Selected style:{' '}
            <strong className="text-slate-900 dark:text-white">
              {(AI_STYLES.find((s) => s.id === pendingStyleId) || AI_STYLES[0]).label}
            </strong>{' '}
            — saved automatically for next time.
          </p>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleConfirmStyle}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[46px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer shadow-sm"
          >
            <span>Start Chatting</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    );
  }

  // Step 2: Interactive Site Guide Chat
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Main Chat Window */}
      <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema flex flex-col overflow-hidden h-[70vh] min-h-[460px] max-h-[680px]">
        {/* Chat Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${activeStyle.tint} ${activeStyle.accent}`}>
              <ActiveIcon className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-slate-900 dark:text-white truncate">
                Recess Arcade AI Guide
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Style: <span className={`font-semibold ${activeStyle.accent}`}>{activeStyle.label}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setPendingStyleId(savedStyleId);
                setPickingStyle(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 accent-fg" aria-hidden="true" />
              <span>Change Style</span>
            </button>
            <button
              type="button"
              onClick={handleClearChat}
              aria-label="Clear chat history"
              title="Clear chat"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-500 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Message List */}
        <div className="flex-1 overflow-y-auto px-3.5 sm:px-5 py-4 space-y-3.5">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[80%] px-3.5 py-2.5 rounded-2xl ${
                    isUser
                      ? 'accent-solid-btn rounded-br-md text-sm font-medium'
                      : 'bg-slate-100 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-md'
                  }`}
                >
                  {isUser ? (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  ) : (
                    <FormattedReply text={msg.text} />
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-3 rounded-2xl rounded-bl-md bg-slate-100 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex gap-1" aria-hidden="true">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.2s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce [animation-delay:-0.1s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-bounce" />
                </span>
                <span>Thinking...</span>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Starter Prompts Strip */}
        {messages.length <= 2 && (
          <div className="px-3.5 sm:px-4 pt-2 pb-1 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {STARTER_PROMPTS.slice(0, 4).map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => sendQuestion(prompt)}
                className="px-3 py-1.5 min-h-[34px] rounded-xl bg-slate-100 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer transition-colors disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center gap-2 shrink-0"
        >
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask how to use Recess Arcade..."
            aria-label="Ask the AI Guide a question"
            maxLength={1500}
            className="flex-1 min-w-0 px-3.5 py-2.5 min-h-[44px] text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <motion.button
            type="submit"
            whileTap={{ scale: 0.94 }}
            disabled={loading || !input.trim()}
            aria-label="Send question"
            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-xl accent-solid-btn text-sm font-bold cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Ask</span>
          </motion.button>
        </form>
      </div>

      {/* Right Sidebar: Common Questions + Direct Jump Links */}
      <div className="lg:col-span-4 space-y-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema space-y-3">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Suggested Questions
          </h3>
          <div className="space-y-1.5">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => sendQuestion(prompt)}
                className="w-full px-3 py-2.5 min-h-[40px] rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200/80 dark:border-slate-800 hover:border-cyan-500/50 text-left text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <span className="leading-snug">{prompt}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-white/10 card-cinema space-y-3">
          <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
            Jump Straight To
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {quickShortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="flex items-center gap-2 px-3 py-2.5 min-h-[42px] rounded-xl bg-slate-50 dark:bg-slate-950/75 border border-slate-200/80 dark:border-slate-800 hover:border-cyan-500/50 text-xs font-semibold text-slate-800 dark:text-slate-100 cursor-pointer transition-colors"
                >
                  <Icon className="w-3.5 h-3.5 accent-fg shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
