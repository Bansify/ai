import React, { useMemo, useState } from 'react';
import { Library, Plus, Trash2, ArrowUpRight } from 'lucide-react';

export interface PromptTemplate {
  id: string;
  title: string;
  prompt: string;
}

const KEY = 'bansify-ai-prompt-library';

const DEFAULTS: PromptTemplate[] = [
  { id: 'explain', title: 'Explain a codebase', prompt: 'Explain the structure of this project and where the main entry points are.' },
  { id: 'rewrite', title: 'Rewrite for clarity', prompt: 'Rewrite the text below so it is clear, short and easy to follow.' },
  { id: 'debug', title: 'Find the root cause', prompt: 'Here is an error. Walk me through the root cause step by step.' },
  { id: 'plan', title: 'Plan a launch', prompt: 'Help me plan a one-week launch for a small product.' },
  { id: 'review', title: 'Review this diff', prompt: 'Review this change for bugs, edge cases and readability.' },
];

const SEALS = [
  'bansify-seal-blue',
  'bansify-seal-purple',
  'bansify-seal-cyan',
  'bansify-seal-mint',
  'bansify-seal-peach',
  'bansify-seal-rose',
];

function load(): PromptTemplate[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as PromptTemplate[]) : null;
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

/** Prompt templates saved on this device, ready to send into a chat. */
const LibraryView: React.FC<{ onUse: (prompt: string) => void }> = ({ onUse }) => {
  const [items, setItems] = useState<PromptTemplate[]>(() => load());
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');

  const save = (next: PromptTemplate[]) => {
    setItems(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage disabled */
    }
  };

  const add = () => {
    if (!prompt.trim()) return;
    save([
      { id: `p-${Date.now()}`, title: title.trim() || prompt.trim().slice(0, 40), prompt: prompt.trim() },
      ...items,
    ]);
    setTitle('');
    setPrompt('');
  };

  const count = useMemo(() => items.length, [items]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[980px] px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center gap-3.5">
          <div className="bansify-seal bansify-seal-mint w-12 h-12 shrink-0">
            <Library className="w-5 h-5" strokeWidth={1.9} />
          </div>
          <div>
            <h1 className="text-[24px] sm:text-[28px] font-semibold leading-tight text-[var(--bansify-on-surface)]">
              Library
            </h1>
            <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)] tabular-nums">
              {count} reusable prompt templates saved on this device.
            </p>
          </div>
        </div>

        {/* Expressive Composer Card */}
        <div className="rounded-[26px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-5 space-y-3">
          <h2 className="text-[16px] font-semibold text-[var(--bansify-on-surface)]">Add a template</h2>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Template title"
            className="w-full rounded-[16px] border border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] px-4 py-2.5 text-[14px] text-[var(--bansify-on-surface)] placeholder:text-[var(--bansify-on-surface-variant)] outline-none focus:border-[var(--bansify-primary)]"
          />
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Write a prompt you reuse often…"
            rows={3}
            className="w-full rounded-[16px] border border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] px-4 py-2.5 text-[14px] text-[var(--bansify-on-surface)] placeholder:text-[var(--bansify-on-surface-variant)] outline-none resize-y focus:border-[var(--bansify-primary)]"
          />
          <button
            type="button"
            onClick={add}
            disabled={!prompt.trim()}
            className="bansify-btn-primary"
          >
            <Plus className="w-4 h-4" strokeWidth={2.1} />
            <span>Save prompt</span>
          </button>
        </div>

        {/* Template Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-[24px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-5 flex flex-col gap-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <span className={`bansify-seal ${SEALS[idx % SEALS.length]} w-10 h-10 text-[14px] font-bold shrink-0`}>
                  <span>{item.title.slice(0, 1).toUpperCase()}</span>
                </span>
                <button
                  type="button"
                  onClick={() => save(items.filter((i) => i.id !== item.id))}
                  title="Delete"
                  aria-label="Delete prompt"
                  className="bansify-icon-circle w-8 h-8 bg-transparent hover:text-[var(--bansify-error)]"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.85} />
                </button>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-[16px] font-semibold truncate text-[var(--bansify-on-surface)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--bansify-on-surface-variant)] line-clamp-3">
                  {item.prompt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUse(item.prompt)}
                className="bansify-btn-tonal w-full mt-auto"
              >
                <span>Use in Chat</span>
                <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LibraryView;
