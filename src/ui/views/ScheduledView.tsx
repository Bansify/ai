import React, { useState } from 'react';
import { CalendarClock, Plus, Trash2, Info, Play } from 'lucide-react';

interface QueuedPrompt {
  id: string;
  prompt: string;
  runAt: string;
}

const KEY = 'bansify-ai-scheduled';

function load(): QueuedPrompt[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as QueuedPrompt[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const ScheduledView: React.FC<{ onRun: (prompt: string) => void }> = ({ onRun }) => {
  const [items, setItems] = useState<QueuedPrompt[]>(() => load());
  const [prompt, setPrompt] = useState('');
  const [runAt, setRunAt] = useState('');

  const save = (next: QueuedPrompt[]) => {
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
      ...items,
      { id: `s-${Date.now()}`, prompt: prompt.trim(), runAt: runAt || new Date().toISOString().slice(0, 16) },
    ]);
    setPrompt('');
    setRunAt('');
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[980px] px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center gap-3.5">
          <div className="bansify-seal bansify-seal-peach w-12 h-12 shrink-0">
            <CalendarClock className="w-5 h-5" strokeWidth={1.9} />
          </div>
          <div>
            <h1 className="text-[24px] sm:text-[28px] font-semibold leading-tight text-[var(--bansify-on-surface)]">
              Scheduled
            </h1>
            <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)]">
              Queue prompts locally on this device to run when you open Bansify AI.
            </p>
          </div>
        </div>

        <div className="rounded-[24px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-4 flex items-start gap-3">
          <span className="bansify-seal bansify-seal-blue w-9 h-9 shrink-0">
            <Info className="w-4 h-4" strokeWidth={1.9} />
          </span>
          <p className="text-[13px] leading-relaxed text-[var(--bansify-on-surface-variant)]">
            This queue stays strictly on this device. Nothing runs in the background while the app is closed.
          </p>
        </div>

        <div className="rounded-[26px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-5 space-y-3">
          <h2 className="text-[16px] font-semibold text-[var(--bansify-on-surface)]">Queue a prompt</h2>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Prompt to queue…"
            rows={2}
            className="w-full rounded-[16px] border border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] px-4 py-2.5 text-[14px] text-[var(--bansify-on-surface)] placeholder:text-[var(--bansify-on-surface-variant)] outline-none resize-y focus:border-[var(--bansify-primary)]"
          />
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="datetime-local"
              value={runAt}
              onChange={(e) => setRunAt(e.target.value)}
              className="rounded-full border border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] px-4 py-2.5 text-[13px] text-[var(--bansify-on-surface)] outline-none focus:border-[var(--bansify-primary)] tabular-nums"
            />
            <button
              type="button"
              onClick={add}
              disabled={!prompt.trim()}
              className="bansify-btn-primary"
            >
              <Plus className="w-4 h-4" strokeWidth={2.1} />
              <span>Add to queue</span>
            </button>
          </div>
        </div>

        <div className="rounded-[24px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] divide-y divide-[var(--hairline)] overflow-hidden">
          {items.length === 0 && (
            <p className="px-5 py-6 text-[13.5px] text-[var(--bansify-on-surface-variant)]">
              Nothing queued yet.
            </p>
          )}
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap sm:flex-nowrap items-center gap-3 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium truncate text-[var(--bansify-on-surface)]">
                  {item.prompt}
                </p>
                <p className="text-[12px] text-[var(--bansify-on-surface-variant)] tabular-nums">
                  {item.runAt}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRun(item.prompt)}
                  className="bansify-btn-tonal min-h-[38px] px-4 text-[13px]"
                >
                  <Play className="w-3.5 h-3.5" strokeWidth={2.1} />
                  <span>Run now</span>
                </button>
                <button
                  type="button"
                  onClick={() => save(items.filter((i) => i.id !== item.id))}
                  title="Remove"
                  aria-label="Remove queued prompt"
                  className="bansify-icon-circle w-9 h-9 bg-transparent hover:text-[var(--bansify-error)]"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.85} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ScheduledView;
