import React from 'react';

export interface AccountAvatarButtonProps {
  name?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
  accountCount?: number;
  compact?: boolean;
  onOpen: (anchor: HTMLElement) => void;
}

export const AccountAvatarButton: React.FC<AccountAvatarButtonProps> = ({
  name,
  username,
  avatarUrl,
  accountCount = 1,
  compact = false,
  onOpen,
}) => {
  const initial = (name || username || 'B').slice(0, 1).toUpperCase();
  const size = compact ? 'h-8 w-8' : 'h-9 w-9';
  const bubbleSize = compact ? '-mr-1.5 h-6 w-6 text-[10px]' : '-mr-2 h-7 w-7 text-[10px]';
  const others = Math.max(accountCount - 1, 0);

  return (
    <button
      type="button"
      onClick={(event) => onOpen(event.currentTarget)}
      className="relative flex shrink-0 items-center rounded-full p-0.5 cursor-pointer transition-transform duration-150 hover:scale-[1.03]"
      aria-label={accountCount > 1 ? `Accounts (${accountCount})` : 'Account'}
      aria-haspopup="dialog"
      title={accountCount > 1 ? 'Switch account' : 'Account'}
    >
      {others > 0 && (
        <span
          className={`${bubbleSize} z-10 flex items-center justify-center rounded-full border-2 border-[var(--bansify-surface-container-low)] bg-[var(--bansify-surface-container-highest)] font-bold text-[var(--bansify-on-surface)] tabular-nums`}
        >
          +{others}
        </span>
      )}
      <span className="bs-plus-avatar-wrap">
        <span className="bs-plus-ring" aria-hidden="true" />
        <span className="bs-plus-avatar-core">
          <span
            className={`${size} flex items-center justify-center overflow-hidden rounded-full bg-[var(--bansify-primary-container)] text-[13px] font-bold tracking-tight text-[var(--bansify-on-primary-container)]`}
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              initial
            )}
          </span>
        </span>
      </span>
    </button>
  );
};

export default AccountAvatarButton;
