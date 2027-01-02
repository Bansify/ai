import React, { useCallback, useEffect, useState } from 'react';
import {
  accountWidgetError,
  closeAccountWidget,
  isAccountWidgetOpen,
  openAccountWidget,
  preloadAccountWidget,
} from '../services/accountWidget';
import { buildAccountMenu, type MenuAccount, type MenuUser } from '../services/accountMenu';
import { ACCOUNTS_WEB_ORIGIN, signOutAccountSlot, type BansifySession } from '../lib/bansifySession';
import { isDemoMode } from '../lib/demoMode';

export interface AccountSheetProps {
  isOpen: boolean;
  anchorEl: HTMLElement | null;
  session: BansifySession | null;
  theme: 'light' | 'dark';
  onClose: () => void;
  onSignOut: () => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
}

const ORIGIN = ACCOUNTS_WEB_ORIGIN;

function toMenuUser(session: BansifySession | null): MenuUser {
  const user = session?.user ?? null;
  return {
    username: user?.username || 'user',
    name: user?.name ?? null,
    email: user?.email || '',
    avatarUrl: user?.avatarUrl ?? user?.avatar_url ?? null,
  };
}

function toMenuAccounts(session: BansifySession | null): MenuAccount[] {
  const list = session?.accounts?.length ? session.accounts : session?.user ? [session.user] : [];
  return list.map((account, index) => ({
    id: account.id || account.username || `account-${index}`,
    authuser: typeof account.authuser === 'number' && Number.isInteger(account.authuser) ? account.authuser : index,
    username: account.username || 'user',
    name: account.name ?? null,
    email: account.email ?? null,
    avatarUrl: account.avatarUrl ?? account.avatar_url ?? null,
  }));
}

export const AccountSheet: React.FC<AccountSheetProps> = ({
  isOpen,
  anchorEl,
  session,
  theme,
  onClose,
  onSignOut,
  onOpenSettings,
  onToggleTheme,
}) => {
  const [fallbackReason, setFallbackReason] = useState<string | null>(null);
  const inDemo = isDemoMode() && session?.user?.id === 'demo-aarav';

  useEffect(() => {
    if (session?.authenticated && !inDemo) preloadAccountWidget(ORIGIN);
  }, [session?.authenticated, inDemo]);

  const open = useCallback(async () => {
    if (inDemo) {
      setFallbackReason('Preview mode uses a local Bansify account sheet.');
      return;
    }

    const accounts = toMenuAccounts(session);
    const matchedIndex = accounts.findIndex(
      (account) =>
        (session?.activeId && account.id === session.activeId) ||
        account.authuser === session?.authuser ||
        (session?.user?.username && account.username === session.user.username)
    );
    const activeIndex = Math.max(matchedIndex, 0);
    const activeAuthuser = accounts[activeIndex]?.authuser ?? session?.authuser ?? 0;

    const { state, opts } = buildAccountMenu({
      user: toMenuUser(session),
      accounts,
      activeId: accounts[activeIndex]?.id ?? null,
      authuser: activeAuthuser,
      theme,
      accountsWebOrigin: ORIGIN,
      href: window.location.href,
      anchorEl,
      extras: [
        {
          label: 'AI settings',
          onClick: () => {
            onClose();
            onOpenSettings();
          },
        },
        {
          label: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
          onClick: () => onToggleTheme(),
        },
      ],
      handlers: {
        onSignOutAccount: (slotId) => {
          onClose();
          void signOutAccountSlot(slotId);
        },
        onSignOutAll: () => {
          onClose();
          onSignOut();
        },
        onError: (message) => setFallbackReason(message),
        onClose,
      },
    });

    const result = await openAccountWidget(ORIGIN, state, opts);
    if (result.ok) {
      setFallbackReason(null);
    } else {
      setFallbackReason((result as { message?: string }).message ?? 'Account widget unavailable');
    }
  }, [session, theme, anchorEl, inDemo, onClose, onOpenSettings, onToggleTheme, onSignOut]);

  useEffect(() => {
    if (!isOpen) return;
    void open();
  }, [isOpen, open]);

  useEffect(() => {
    if (!isOpen || inDemo) return;
    const timer = window.setInterval(() => {
      if (!isAccountWidgetOpen() && !fallbackReason) onClose();
    }, 400);
    return () => window.clearInterval(timer);
  }, [isOpen, inDemo, fallbackReason, onClose]);

  if (!isOpen) return null;
  if (!fallbackReason) return null;

  const user = toMenuUser(session);
  const accounts = toMenuAccounts(session);
  const initial = (user.name || user.username || 'B').slice(0, 1).toUpperCase();

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-start sm:justify-end sm:p-4">
      <button
        type="button"
        aria-label="Close account menu"
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px] cursor-default"
        onClick={() => {
          closeAccountWidget();
          onClose();
        }}
      />
      <div className="relative z-10 mb-[env(safe-area-inset-bottom)] w-full max-w-[320px] rounded-t-[28px] sm:rounded-[26px] border border-[var(--hairline)] bg-[var(--bansify-surface-container-low)] p-3 shadow-[var(--shadow)]">
        <div className="flex items-center gap-3 rounded-[20px] bg-[var(--bansify-surface-container)] p-3">
          <span className="bs-plus-avatar-wrap">
            <span className="bs-plus-ring" aria-hidden="true" />
            <span className="bs-plus-avatar-core">
              <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[var(--bansify-primary-container)] text-sm font-bold text-[var(--bansify-on-primary-container)]">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  initial
                )}
              </span>
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[14.5px] font-semibold text-[var(--bansify-on-surface)]">
              {user.name || user.username}
            </span>
            <span className="block truncate text-[12px] text-[var(--bansify-on-surface-variant)]">
              {user.email}
            </span>
          </span>
        </div>

        {accounts.length > 1 && (
          <div className="mt-2 px-2 py-1 space-y-1">
            <p className="px-2 text-[11.5px] font-semibold text-[var(--bansify-on-surface-variant)]">
              Signed-in accounts
            </p>
            {accounts.map((acc) => (
              <div
                key={acc.id}
                className="flex items-center gap-2.5 rounded-[14px] px-2 py-2 hover:bg-[var(--bansify-surface-container-high)]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bansify-secondary-container)] text-[12px] font-bold text-[var(--bansify-on-secondary-container)]">
                  {(acc.name || acc.username).slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-[var(--bansify-on-surface)]">
                    {acc.name || acc.username}
                  </span>
                  <span className="block truncate text-[11.5px] text-[var(--bansify-on-surface-variant)]">
                    {acc.email}
                  </span>
                </span>
                {acc.username === user.username && (
                  <span className="text-[12px] font-semibold text-[var(--bansify-primary)]">Active</span>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-2 pt-2 border-t border-[var(--hairline)] space-y-0.5">
          <a
            href={`${ORIGIN}/account`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[42px] items-center rounded-[14px] px-3 text-[13.5px] font-medium text-[var(--bansify-on-surface)] hover:bg-[var(--bansify-surface-container-high)] transition-colors"
          >
            Manage Bansify Account
          </a>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="flex min-h-[42px] w-full items-center rounded-[14px] px-3 text-left text-[13.5px] font-medium text-[var(--bansify-on-surface)] hover:bg-[var(--bansify-surface-container-high)] transition-colors cursor-pointer"
          >
            AI settings
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex min-h-[42px] w-full items-center rounded-[14px] px-3 text-left text-[13.5px] font-medium text-[var(--bansify-on-surface)] hover:bg-[var(--bansify-surface-container-high)] transition-colors cursor-pointer"
          >
            {theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onSignOut();
            }}
            className="flex min-h-[42px] w-full items-center rounded-[14px] px-3 text-left text-[13.5px] font-semibold text-[var(--bansify-error)] hover:bg-[var(--bansify-surface-container-high)] transition-colors cursor-pointer"
          >
            {inDemo ? 'Exit preview mode' : 'Sign out'}
          </button>
        </div>

        {!inDemo && (
          <p className="mt-2 px-3 pb-1 text-[11px] text-[var(--bansify-on-surface-variant)]">
            {accountWidgetError() || fallbackReason}
          </p>
        )}
      </div>
    </div>
  );
};

export default AccountSheet;
