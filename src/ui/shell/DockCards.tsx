import React, { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import type { RailItem } from '../BansifyShell';

export const DockTile: React.FC<{ item: RailItem; active?: boolean }> = ({ item, active }) => {
  const [failed, setFailed] = useState(false);
  const Icon = item.icon;
  return (
    <span
      className={`bansify-seal w-10 h-10 transition-transform duration-150 group-hover:scale-[1.06] ${
        active ? 'bansify-seal-primary' : 'bansify-seal-surface'
      }`}
    >
      {item.logoSrc && !failed ? (
        <img
          src={item.logoSrc}
          alt={item.label}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-6 h-6 rounded-[7px] object-cover"
        />
      ) : (
        <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
      )}
    </span>
  );
};

interface DockProps {
  dock: RailItem[];
  panes: RailItem[];
  paneCollapsed: Record<string, boolean>;
  onOpenPane: (item: RailItem) => void;
  onTogglePane: (id: string) => void;
  onClosePane: (id: string) => void;
  accountHref: string;
  email?: string;
  avatarUrl?: string | null;
  displayName: string;
  onAccount: (anchor: HTMLElement | null) => void;
}

/** Right-side Bansify ecosystem app rail & expandable side panes in M3 Expressive style */
export const DockCards: React.FC<DockProps> = ({
  dock,
  panes,
  paneCollapsed,
  onOpenPane,
  onTogglePane,
  onClosePane,
  email,
  avatarUrl,
  displayName,
  onAccount,
}) => {
  const initial = (displayName || 'B').slice(0, 1).toUpperCase();
  return (
    <>
      {panes.map((item) => {
        const isCollapsed = !!paneCollapsed[item.id];
        return (
          <section
            key={item.id}
            className={`hidden xl:flex shrink-0 flex-col overflow-hidden rounded-[24px] border border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] my-3 ${
              isCollapsed ? 'w-16' : 'w-[34%] max-w-[500px]'
            }`}
            aria-label={item.label}
          >
            <div
              className={`flex items-center gap-2.5 h-14 px-3 shrink-0 border-b border-[var(--hairline)] ${
                isCollapsed ? 'justify-center px-0' : ''
              }`}
            >
              {isCollapsed ? (
                <button
                  type="button"
                  onClick={() => onTogglePane(item.id)}
                  title={item.label}
                  aria-label={`Expand ${item.label}`}
                  className="group cursor-pointer"
                >
                  <DockTile item={item} />
                </button>
              ) : (
                <>
                  <DockTile item={item} />
                  <span className="text-[14px] font-semibold truncate text-[var(--bansify-on-surface)]">
                    {item.label}
                  </span>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-auto text-[12px] font-medium text-[var(--bansify-on-surface-variant)] hover:text-[var(--bansify-primary)] whitespace-nowrap"
                    >
                      Open tab
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => onTogglePane(item.id)}
                    title="Collapse"
                    aria-label="Collapse"
                    className="bansify-icon-circle w-8 h-8"
                  >
                    <ChevronRight className="w-4 h-4" strokeWidth={1.85} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onClosePane(item.id)}
                    title="Close"
                    aria-label="Close"
                    className="bansify-icon-circle w-8 h-8"
                  >
                    <X className="w-4 h-4" strokeWidth={1.85} />
                  </button>
                </>
              )}
            </div>
            {!isCollapsed && item.url && (
              <iframe src={item.url} title={item.label} className="flex-1 w-full border-0 bg-white" loading="lazy" />
            )}
          </section>
        );
      })}

      <aside
        className="hidden xl:flex w-[72px] shrink-0 flex-col items-center gap-2 border-l border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] rounded-l-[28px] py-4"
        aria-label="Bansify apps"
      >
        <button
          type="button"
          onClick={(event) => onAccount(event.currentTarget)}
          title={email || displayName}
          aria-label="Account"
          className="cursor-pointer mb-1"
        >
          <span className="bs-plus-avatar-wrap">
            <span className="bs-plus-ring" aria-hidden="true" />
            <span className="bs-plus-avatar-core">
              <span className="w-9 h-9 rounded-full overflow-hidden bg-[var(--bansify-primary-container)] text-[var(--bansify-on-primary-container)] flex items-center justify-center text-[12px] font-bold">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  initial
                )}
              </span>
            </span>
          </span>
        </button>

        <div className="w-8 h-px bg-[var(--hairline)] my-1" />

        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-2.5 no-scrollbar py-1">
          {dock.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenPane(item)}
              title={item.label}
              aria-label={`Open ${item.label}`}
              className="group cursor-pointer"
            >
              <DockTile item={item} active={panes.some((p) => p.id === item.id)} />
            </button>
          ))}
        </div>
      </aside>
    </>
  );
};

export default DockCards;
