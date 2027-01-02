import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Menu,
  X,
  MessageSquare,
  History,
  Cpu,
  FolderGit2,
  Library,
  CalendarClock,
  Sun,
  Moon,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import ChatV2 from '../features/chat/v2/ChatV2';
import { fetchModels, type WorkerModel } from '../services/workerClient';
import { APP_DOCK } from '../data/dock';
import PanelCard from './shell/PanelCard';
import { DockCards } from './shell/DockCards';
import AccountSheet from '../components/AccountSheet';
import AccountAvatarButton from '../components/AccountAvatarButton';
import type { BansifySession } from '../lib/bansifySession';
import HistoryView from './views/HistoryView';
import ModelsView from './views/ModelsView';
import LibraryView from './views/LibraryView';
import ScheduledView from './views/ScheduledView';
import SettingsView from './views/SettingsView';

export interface ShellUser {
  name?: string;
  username?: string;
  email?: string;
  avatarUrl?: string | null;
}

export interface RailItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  url?: string;
  logoSrc?: string;
}

type Section = 'chat' | 'history' | 'models' | 'studio' | 'library' | 'scheduled' | 'settings';

interface BansifyShellProps {
  user?: ShellUser | null;
  themeMode: string;
  accent?: string;
  onChangeAccent?: (accent: string) => void;
  onToggleTheme: () => void;
  onLogout?: () => void;
  accountHref: string;
  session?: BansifySession | null;
  models?: string[];
  isDemo?: boolean;
  onExitDemo?: () => void;
}

const SECTIONS = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'history', label: 'History', icon: History },
  { id: 'models', label: 'Models', icon: Cpu },
  { id: 'studio', label: 'Studio', icon: FolderGit2 },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'scheduled', label: 'Scheduled', icon: CalendarClock },
];

const PROVIDER_LABELS: Record<string, string> = {
  groq: 'Groq (free)',
  gemini: 'Google Gemini (free)',
  'cloudflare-ai': 'Cloudflare Workers AI (free)',
  zai: 'Z.ai GLM (free)',
  openrouter: 'OpenRouter (free)',
  sambanova: 'SambaNova (free)',
  sarvam: 'Sarvam AI (paid)',
};

/**
 * Main workspace shell modeled directly after pay.bansify.com and accounts.bansify.com:
 * rounded sticky drawer/rail, rounded-bottom topbar with grouped action buttons,
 * soft M3 Expressive surfaces, scallop seals, and Space Grotesk typography.
 */
export const BansifyShell: React.FC<BansifyShellProps> = ({
  user,
  themeMode,
  accent = 'indigo',
  onChangeAccent,
  onToggleTheme,
  onLogout,
  accountHref,
  session,
  isDemo = false,
  onExitDemo,
}) => {
  const [section, setSection] = useState<Section>('chat');
  const [open, setOpen] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [panes, setPanes] = useState<RailItem[]>([]);
  const [paneCollapsed, setPaneCollapsed] = useState<Record<string, boolean>>({});
  const [model, setModel] = useState<string | undefined>(undefined);
  const [catalog, setCatalog] = useState<WorkerModel[]>([]);
  const [query, setQuery] = useState('');
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [draftPrompt, setDraftPrompt] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchModels();
        if (!cancelled) setCatalog(list);
      } catch {
        // Offline or signed out: picker remains on Auto.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const modelGroups = useMemo(() => {
    const byProvider = new Map<string, WorkerModel[]>();
    for (const m of catalog) {
      const list = byProvider.get(m.provider_id) ?? [];
      list.push(m);
      byProvider.set(m.provider_id, list);
    }
    return Array.from(byProvider.entries());
  }, [catalog]);

  const isDark = themeMode === 'dark';
  const displayName = user?.name || user?.username || 'Bansify user';
  const [accountSheet, setAccountSheet] = useState<{ open: boolean; anchor: HTMLElement | null }>({
    open: false,
    anchor: null,
  });
  const openAccountSheet = (anchor: HTMLElement | null) => setAccountSheet({ open: true, anchor });
  const closeAccountSheet = () => setAccountSheet((state) => ({ ...state, open: false }));

  const title = useMemo(
    () => (section === 'settings' ? 'Settings' : SECTIONS.find((n) => n.id === section)?.label ?? 'Chat'),
    [section]
  );

  const openPane = (item: RailItem) =>
    setPanes((list) => (list.some((p) => p.id === item.id) ? list : [...list, item].slice(-2)));

  const usePrompt = (prompt: string) => {
    setDraftPrompt({ id: Date.now(), text: prompt });
    setSection('chat');
  };

  const panel = (drawer: boolean) => (
    <PanelCard
      open={open}
      drawer={drawer}
      brandName="Bansify"
      product="AI"
      logoSrc="/icon-192.png"
      sections={SECTIONS}
      activeSection={section}
      settingsActive={section === 'settings'}
      onSelect={(id) => setSection(id as Section)}
      onOpenSettings={() => setSection('settings')}
      onToggleOpen={() => setOpen((v) => !v)}
      onCloseDrawer={() => setMobileNav(false)}
      isDark={isDark}
      onToggleTheme={onToggleTheme}
      displayName={displayName}
      email={user?.email}
      avatarUrl={user?.avatarUrl}
      accountHref={accountHref}
      onAccount={openAccountSheet}
    />
  );

  return (
    <div className="flex h-[100dvh] w-full bg-[var(--bansify-surface)] text-[var(--bansify-on-surface)] overflow-hidden">
      {/* Desktop Sticky Expressive Drawer / Rail */}
      <div className="hidden md:block shrink-0 h-full">{panel(false)}</div>

      {/* Mobile Slide-Over Drawer */}
      {mobileNav && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileNav(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px] cursor-default"
          />
          <div className="absolute left-0 top-0 bottom-0 h-full">{panel(true)}</div>
        </div>
      )}

      {/* Center Workspace Column */}
      <div className="flex flex-1 min-w-0 flex-col h-full overflow-hidden">
        {/* Sticky Rounded-Bottom Topbar (exact pay.bansify.com geometry) */}
        <header className="shrink-0 z-20 px-0 sm:px-4 md:px-6">
          <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-3 rounded-b-[24px] border-b sm:border-x border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] px-3.5 sm:px-5 py-2.5 shadow-[var(--shadow-soft)]">
            {/* Left: Menu (mobile) + Section Context + Model picker on Chat */}
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMobileNav(true)}
                aria-label="Open navigation"
                className="bansify-icon-circle md:hidden w-10 h-10 bg-[var(--bansify-surface-container-high)]"
              >
                <Menu className="w-5 h-5" strokeWidth={1.9} />
              </button>

              <span className="text-[17px] sm:text-[18px] font-bold tracking-tight whitespace-nowrap shrink-0 text-[var(--bansify-on-surface)]">
                {section === 'chat' ? (
                  <>
                    <span className="md:hidden">
                      <span className="text-[var(--bansify-primary)]">Bansify</span> AI
                    </span>
                    <span className="hidden md:inline">{title}</span>
                  </>
                ) : (
                  title
                )}
              </span>

              {section === 'chat' && (
                <select
                  value={model ?? ''}
                  onChange={(e) => setModel(e.target.value || undefined)}
                  aria-label="Model and provider"
                  className="ml-1 h-9 max-w-[165px] sm:max-w-[230px] truncate rounded-full border border-[var(--hairline)] bg-[var(--bansify-surface-container)] px-3 text-[12.5px] font-medium text-[var(--bansify-on-surface)] outline-none cursor-pointer focus:border-[var(--bansify-primary)]"
                >
                  <option value="">Auto · best free</option>
                  {modelGroups.map(([providerId, list]) => (
                    <optgroup key={providerId} label={PROVIDER_LABELS[providerId] ?? providerId}>
                      {list.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.display_name}
                          {m.is_free ? '' : ' · paid'}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              )}

              {isDemo && (
                <button
                  type="button"
                  onClick={onExitDemo}
                  title="Preview mode active — click to view sign-in screen"
                  className="hidden lg:inline-flex items-center gap-1.5 ml-2 text-[12px] font-medium text-[var(--bansify-on-surface-variant)] hover:text-[var(--bansify-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Preview mode</span>
                  <span aria-hidden="true">·</span>
                  <span className="underline underline-offset-2">Sign-in screen</span>
                </button>
              )}
            </div>

            {/* Right: Grouped circular controls (exact pay.bansify.com topbar-actions-group) + Avatar */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-0.5 rounded-full border border-[var(--hairline)] bg-[var(--bansify-surface-container-high)] p-[3px]">
                <button
                  type="button"
                  onClick={() => {
                    if (searchOpen && query.trim()) {
                      setSection('history');
                    } else {
                      setSearchOpen((v) => !v);
                    }
                  }}
                  title="Search chats"
                  aria-label="Search chats"
                  className={`flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
                    searchOpen
                      ? 'bg-[var(--bansify-primary-container)] text-[var(--bansify-on-primary-container)]'
                      : 'text-[var(--bansify-on-surface)] hover:bg-[var(--bansify-surface-container-highest)]'
                  }`}
                >
                  <Search className="w-[17px] h-[17px]" strokeWidth={1.9} />
                </button>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                  aria-label="Toggle theme"
                  className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[var(--bansify-on-surface)] hover:bg-[var(--bansify-surface-container-highest)] transition-colors cursor-pointer"
                >
                  {isDark ? <Sun className="w-[17px] h-[17px]" strokeWidth={1.9} /> : <Moon className="w-[17px] h-[17px]" strokeWidth={1.9} />}
                </button>
                {isDemo && onExitDemo && (
                  <button
                    type="button"
                    onClick={onExitDemo}
                    title="View sign-in screen"
                    aria-label="View sign-in screen"
                    className="flex lg:hidden h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[var(--bansify-on-surface)] hover:bg-[var(--bansify-surface-container-highest)] transition-colors cursor-pointer"
                  >
                    <LogOut className="w-[16px] h-[16px]" strokeWidth={1.9} />
                  </button>
                )}
              </div>

              <span className="xl:hidden">
                <AccountAvatarButton
                  name={user?.name}
                  username={user?.username}
                  avatarUrl={user?.avatarUrl}
                  accountCount={session?.accounts?.length || 1}
                  compact
                  onOpen={openAccountSheet}
                />
              </span>
            </div>
          </div>

          {/* Expandable Search Pill Bar (matching pay.bansify.com search-page-bar) */}
          {searchOpen && (
            <div className="mx-auto mt-2.5 w-full max-w-[1120px] px-3 sm:px-0">
              <div className="flex items-center gap-2.5 min-h-[48px] rounded-full border border-[var(--hairline)] bg-[var(--bansify-surface-container)] px-4 focus-within:border-[var(--bansify-primary)]">
                <Search className="w-4 h-4 text-[var(--bansify-on-surface-variant)] shrink-0" strokeWidth={1.9} />
                <input
                  value={query}
                  autoFocus
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && query.trim()) {
                      setSection('history');
                    }
                    if (e.key === 'Escape') {
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search conversations…"
                  className="flex-1 min-w-0 bg-transparent text-[14.5px] text-[var(--bansify-on-surface)] placeholder:text-[var(--bansify-on-surface-variant)] outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="Clear search"
                    className="bansify-icon-circle w-8 h-8 bg-[var(--bansify-surface-container-highest)]"
                  >
                    <X className="w-4 h-4" strokeWidth={1.9} />
                  </button>
                )}
              </div>
            </div>
          )}
        </header>

        {/* Active View Viewport */}
        <main className="flex-1 min-h-0 overflow-hidden">
          {section === 'chat' && (
            <ChatV2
              selectedModel={model}
              requestedConversationId={activeConversationId}
              draftPrompt={draftPrompt}
              userName={displayName}
            />
          )}
          {section === 'history' && (
            <HistoryView
              searchQuery={query}
              onResume={(id) => {
                setActiveConversationId(id);
                setSection('chat');
              }}
            />
          )}
          {section === 'models' && <ModelsView selected={model} onSelect={setModel} />}
          {section === 'studio' && (
            <div className="h-full overflow-y-auto">
              <div className="mx-auto w-full max-w-[980px] px-4 sm:px-6 py-6 space-y-6">
                <div className="flex items-center gap-3.5">
                  <div className="bansify-seal bansify-seal-blue w-12 h-12">
                    <FolderGit2 className="w-5 h-5" strokeWidth={1.9} />
                  </div>
                  <div>
                    <h1 className="text-[24px] sm:text-[28px] font-semibold leading-tight text-[var(--bansify-on-surface)]">
                      Studio
                    </h1>
                    <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)]">
                      Connect GitHub repositories for browsing, editing, and live previews.
                    </p>
                  </div>
                </div>

                <div className="rounded-[26px] bg-[var(--bansify-surface-container)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="space-y-1.5 min-w-0">
                    <h2 className="text-[18px] font-semibold text-[var(--bansify-on-surface)]">
                      GitHub Workspace Sync
                    </h2>
                    <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)] max-w-[54ch] leading-relaxed">
                      Authorize your GitHub installation to open branches, edit files directly, and stage ZIP package updates straight into repositories.
                    </p>
                  </div>
                  <a
                    href="https://github.com/settings/installations"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bansify-btn-primary shrink-0"
                  >
                    <span>Manage GitHub</span>
                    <ExternalLink className="w-4 h-4" strokeWidth={2} />
                  </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="rounded-[24px] bg-[var(--bansify-surface-container)] p-5 space-y-2">
                    <h3 className="text-[16px] font-semibold text-[var(--bansify-on-surface)]">File Explorer & Editor</h3>
                    <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)] leading-relaxed">
                      Navigate hierarchical directories, inspect commits, and write clean code edits inside your connected repository.
                    </p>
                  </div>
                  <div className="rounded-[24px] bg-[var(--bansify-surface-container)] p-5 space-y-2">
                    <h3 className="text-[16px] font-semibold text-[var(--bansify-on-surface)]">ZIP Unpack & Sync</h3>
                    <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)] leading-relaxed">
                      Upload local ZIP archives, review extracted files side-by-side, and push staged updates directly to your branch.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          {section === 'library' && <LibraryView onUse={usePrompt} />}
          {section === 'scheduled' && <ScheduledView onRun={usePrompt} />}
          {section === 'settings' && (
            <SettingsView
              isDark={isDark}
              accent={accent}
              onChangeAccent={onChangeAccent}
              onToggleTheme={onToggleTheme}
              selectedModel={model}
              onSelectModel={setModel}
              modelCount={catalog.length}
              userEmail={user?.email}
              accountHref={accountHref}
              isDemo={isDemo}
              onExitDemo={onExitDemo}
              onSignOut={onLogout}
            />
          )}
        </main>
      </div>

      {/* Right Ecosystem Dock Rail */}
      <DockCards
        dock={APP_DOCK}
        panes={panes}
        paneCollapsed={paneCollapsed}
        onOpenPane={openPane}
        onTogglePane={(id) => setPaneCollapsed((m) => ({ ...m, [id]: !m[id] }))}
        onClosePane={(id) => setPanes((list) => list.filter((p) => p.id !== id))}
        accountHref={accountHref}
        email={user?.email}
        avatarUrl={user?.avatarUrl}
        displayName={displayName}
        onAccount={openAccountSheet}
      />

      <AccountSheet
        isOpen={accountSheet.open}
        anchorEl={accountSheet.anchor}
        session={session ?? null}
        theme={isDark ? 'dark' : 'light'}
        onClose={closeAccountSheet}
        onSignOut={() => {
          if (onLogout) onLogout();
          else window.location.href = accountHref;
        }}
        onOpenSettings={() => setSection('settings')}
        onToggleTheme={onToggleTheme}
      />
    </div>
  );
};
