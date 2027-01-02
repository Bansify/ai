import React from 'react';
import { Sun, Moon, ExternalLink, Cpu, Settings, Check, Eye } from 'lucide-react';

interface SettingsViewProps {
  isDark: boolean;
  accent?: string;
  onChangeAccent?: (accent: string) => void;
  onToggleTheme: () => void;
  selectedModel?: string;
  onSelectModel: (id: string | undefined) => void;
  modelCount: number;
  userEmail?: string;
  accountHref: string;
  isDemo?: boolean;
  onExitDemo?: () => void;
  onSignOut?: () => void;
}

const ACCENTS = [
  { id: 'indigo', label: 'Indigo', color: '#4b46c8' },
  { id: 'ocean', label: 'Ocean', color: '#0494f4' },
  { id: 'emerald', label: 'Emerald', color: '#1a7f42' },
  { id: 'amber', label: 'Amber', color: '#b85e0a' },
  { id: 'rose', label: 'Rose', color: '#c91f66' },
  { id: 'violet', label: 'Violet', color: '#6d28d9' },
];

const Row: React.FC<{
  label: string;
  value: string;
  action: string;
  onClick: () => void;
  danger?: boolean;
}> = ({ label, value, action, onClick, danger }) => (
  <div className="flex items-center gap-3 px-5 py-4">
    <div className="min-w-0 flex-1">
      <p className="text-[14.5px] font-semibold text-[var(--bansify-on-surface)]">{label}</p>
      <p className="text-[12.5px] text-[var(--bansify-on-surface-variant)] truncate">{value}</p>
    </div>
    <button
      type="button"
      onClick={onClick}
      className={
        danger
          ? 'shrink-0 min-h-[38px] px-4 rounded-full border border-[var(--bansify-error)]/40 text-[13px] font-semibold text-[var(--bansify-error)] hover:bg-[var(--bansify-error)]/10 transition-colors cursor-pointer whitespace-nowrap'
          : 'bansify-btn-tonal min-h-[38px] px-4 text-[13px] shrink-0'
      }
    >
      {action}
    </button>
  </div>
);

/** Settings modeled directly on pay.bansify.com: theme cards, accent swatches, M3 switch, and clean account rows. */
const SettingsView: React.FC<SettingsViewProps> = ({
  isDark,
  accent = 'indigo',
  onChangeAccent,
  onToggleTheme,
  selectedModel,
  onSelectModel,
  modelCount,
  userEmail,
  accountHref,
  isDemo = false,
  onExitDemo,
  onSignOut,
}) => (
  <div className="h-full overflow-y-auto">
    <div className="mx-auto max-w-[980px] px-4 sm:px-6 py-6 space-y-6">
      <div className="flex items-center gap-3.5">
        <div className="bansify-seal bansify-seal-purple w-12 h-12 shrink-0">
          <Settings className="w-5 h-5" strokeWidth={1.9} />
        </div>
        <div>
          <h1 className="text-[24px] sm:text-[28px] font-semibold leading-tight text-[var(--bansify-on-surface)]">
            Settings
          </h1>
          <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)]">
            Customize appearance, default model routing, and your Bansify Account.
          </p>
        </div>
      </div>

      {/* Appearance & Accent Swatches (exact pay.bansify.com pattern) */}
      <section className="rounded-[26px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="text-[17px] font-semibold text-[var(--bansify-on-surface)]">Appearance</h2>
          <p className="text-[13px] text-[var(--bansify-on-surface-variant)] mt-0.5">
            Matches Bansify Accounts and Bansify Pay expressive surfaces.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              if (!isDark) onToggleTheme();
            }}
            className={`flex items-center gap-3 rounded-[20px] border-[1.5px] p-4 text-left transition-colors cursor-pointer ${
              isDark
                ? 'border-[var(--bansify-primary)] bg-[var(--bansify-primary-container)]/14'
                : 'border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] hover:bg-[var(--bansify-surface-container-high)]'
            }`}
          >
            <span className="bansify-seal bansify-seal-purple w-10 h-10 shrink-0">
              <Moon className="w-4 h-4" strokeWidth={1.9} />
            </span>
            <span className="min-w-0">
              <strong className="block text-[14.5px] font-semibold text-[var(--bansify-on-surface)]">
                Dark mode
              </strong>
              <span className="block text-[12px] text-[var(--bansify-on-surface-variant)]">
                #121118 obsidian surface
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (isDark) onToggleTheme();
            }}
            className={`flex items-center gap-3 rounded-[20px] border-[1.5px] p-4 text-left transition-colors cursor-pointer ${
              !isDark
                ? 'border-[var(--bansify-primary)] bg-[var(--bansify-primary-container)]/14'
                : 'border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] hover:bg-[var(--bansify-surface-container-high)]'
            }`}
          >
            <span className="bansify-seal bansify-seal-peach w-10 h-10 shrink-0">
              <Sun className="w-4 h-4" strokeWidth={1.9} />
            </span>
            <span className="min-w-0">
              <strong className="block text-[14.5px] font-semibold text-[var(--bansify-on-surface)]">
                Light mode
              </strong>
              <span className="block text-[12px] text-[var(--bansify-on-surface-variant)]">
                #f7f5fa lavender canvas
              </span>
            </span>
          </button>
        </div>

        <div className="space-y-2.5">
          <p className="text-[13px] font-semibold text-[var(--bansify-on-surface-variant)]">Accent color</p>
          <div className="flex flex-wrap gap-2.5">
            {ACCENTS.map((item) => {
              const selected = accent === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeAccent?.(item.id)}
                  className={`inline-flex items-center gap-2 min-h-[44px] rounded-full border-[1.5px] pl-2 pr-3.5 text-[13.5px] font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'border-[var(--bansify-primary)] bg-[var(--bansify-primary-container)]/14 text-[var(--bansify-on-surface)]'
                      : 'border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] text-[var(--bansify-on-surface)] hover:bg-[var(--bansify-surface-container-high)]'
                  }`}
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: item.color }}
                  >
                    {selected && <Check className="w-3.5 h-3.5" strokeWidth={2.8} />}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--hairline)] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-[var(--bansify-on-surface)]">Typography</p>
            <p className="text-[12.5px] text-[var(--bansify-on-surface-variant)]">
              Space Grotesk · Unified font matching Bansify Accounts
            </p>
          </div>
          <span className="text-[13px] font-semibold text-[var(--bansify-primary)] whitespace-nowrap">
            Space Grotesk
          </span>
        </div>
      </section>

      {/* Account & Workspace Rows */}
      <section className="rounded-[26px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] divide-y divide-[var(--hairline)] overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4">
          <div className="min-w-0 flex-1">
            <p className="text-[14.5px] font-semibold text-[var(--bansify-on-surface)]">Default model</p>
            <p className="text-[12.5px] text-[var(--bansify-on-surface-variant)] truncate tabular-nums">
              {selectedModel ? selectedModel : `Auto · best free (${modelCount} models available)`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectModel(undefined)}
            className="bansify-btn-tonal min-h-[38px] px-4 text-[13px] shrink-0"
          >
            <Cpu className="w-3.5 h-3.5" strokeWidth={1.9} />
            <span>Reset</span>
          </button>
        </div>

        <Row
          label="Account"
          value={userEmail || 'Not signed in'}
          action="Manage"
          onClick={() => {
            window.location.href = accountHref;
          }}
        />
        <Row
          label="Plan and billing"
          value="Bansify Plus and storage on Bansify Pay"
          action="Open Pay"
          onClick={() => {
            window.location.href = 'https://pay.bansify.com';
          }}
        />
        <Row
          label="Local cache"
          value="Prompt templates and queued prompts saved in this browser"
          action="Clear"
          danger
          onClick={() => {
            try {
              localStorage.removeItem('bansify-ai-history');
              Object.keys(localStorage)
                .filter((k) => k.startsWith('bansify-ai'))
                .forEach((k) => localStorage.removeItem(k));
            } catch {
              /* storage disabled */
            }
          }}
        />
      </section>

      {isDemo && onExitDemo && (
        <section className="rounded-[26px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="bansify-seal bansify-seal-cyan w-10 h-10 shrink-0">
              <Eye className="w-4 h-4" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-[14.5px] font-semibold text-[var(--bansify-on-surface)]">
                AI Studio preview mode
              </p>
              <p className="text-[12.5px] text-[var(--bansify-on-surface-variant)]">
                Inactive on production *.bansify.com domains.
              </p>
            </div>
          </div>
          <button type="button" onClick={onExitDemo} className="bansify-btn-tonal">
            Show sign-in screen
          </button>
        </section>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1 pb-4">
        <a
          href="https://bansify.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--bansify-on-surface-variant)] hover:text-[var(--bansify-primary)] transition-colors"
        >
          <span>Bansify ecosystem</span>
          <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.85} />
        </a>

        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[40px] px-5 rounded-full border border-[var(--bansify-error)]/40 text-[13px] font-semibold text-[var(--bansify-error)] hover:bg-[var(--bansify-error)]/10 transition-colors cursor-pointer"
          >
            {isDemo ? 'Exit preview mode' : 'Sign out'}
          </button>
        )}
      </div>
    </div>
  </div>
);

export default SettingsView;
