import React from 'react';
import { ChevronLeft, ChevronRight, Settings, Sun, Moon } from 'lucide-react';
import type { RailItem } from '../BansifyShell';

export interface PanelSection {
  id: string;
  label: string;
  icon: RailItem['icon'];
}

interface PanelCardProps {
  open: boolean;
  drawer: boolean;
  brandName: string;
  product: string;
  logoSrc: string;
  sections: PanelSection[];
  activeSection: string;
  settingsActive: boolean;
  onSelect: (id: string) => void;
  onOpenSettings: () => void;
  onToggleOpen: () => void;
  onCloseDrawer: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  displayName: string;
  email?: string;
  avatarUrl?: string | null;
  accountHref: string;
  onAccount: (anchor: HTMLElement | null) => void;
}

const NavItem: React.FC<{
  label: string;
  icon: RailItem['icon'];
  open: boolean;
  active: boolean;
  onClick: () => void;
}> = ({ label, icon: Icon, open, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    aria-current={active ? 'page' : undefined}
    className={`flex h-12 min-h-[48px] items-center rounded-full cursor-pointer transition-colors duration-150 whitespace-nowrap ${
      open ? 'w-full gap-3.5 px-4' : 'w-12 justify-center mx-auto'
    } ${
      active
        ? 'bg-[var(--bansify-primary-container)] text-[var(--bansify-on-primary-container)] font-semibold'
        : 'text-[var(--bansify-on-surface-variant)] hover:bg-[var(--bansify-surface-container)] hover:text-[var(--bansify-on-surface)] font-medium'
    }`}
  >
    <Icon className="w-[20px] h-[20px] shrink-0" strokeWidth={active ? 2.1 : 1.8} />
    {open && <span className="truncate text-[14.5px]">{label}</span>}
  </button>
);

/** Left Expressive Drawer / Rail modeled directly on pay.bansify.com */
const PanelCard: React.FC<PanelCardProps> = ({
  open,
  drawer,
  brandName,
  product,
  sections,
  activeSection,
  settingsActive,
  onSelect,
  onOpenSettings,
  onToggleOpen,
  onCloseDrawer,
  isDark,
  onToggleTheme,
  displayName,
  email,
  avatarUrl,
  onAccount,
}) => {
  const isOpen = drawer ? true : open;
  const initial = (displayName || 'B').slice(0, 1).toUpperCase();

  return (
    <aside
      aria-label="Workspace navigation"
      className={`flex h-full flex-col overflow-hidden bg-[var(--bansify-surface-container-low)] border-r border-[var(--hairline)] rounded-r-[28px] py-4 transition-[width] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isOpen ? 'w-[280px] px-3' : 'w-[80px] px-3'
      }`}
    >
      {/* Drawer Header: Bansify Seal + Brand Title + Collapse icon-circle */}
      <div className={`flex items-center h-11 mb-5 shrink-0 ${isOpen ? 'justify-between gap-2 px-1.5' : 'justify-center'}`}>
        <button
          type="button"
          onClick={drawer ? onCloseDrawer : onToggleOpen}
          title={isOpen ? 'Collapse navigation' : 'Expand navigation'}
          aria-label={isOpen ? 'Collapse navigation' : 'Expand navigation'}
          className="flex items-center gap-3 min-w-0 cursor-pointer"
        >
          <span className="bansify-seal bansify-seal-primary w-10 h-10 text-[16px] font-bold">
            <span>B</span>
          </span>
          {isOpen && (
            <span className="truncate text-[19px] font-bold tracking-tight leading-none">
              <span className="text-[var(--bansify-primary)]">{brandName}</span>{' '}
              <span className="text-[var(--bansify-on-surface)]">{product}</span>
            </span>
          )}
        </button>

        {isOpen && (
          <button
            type="button"
            onClick={drawer ? onCloseDrawer : onToggleOpen}
            title="Collapse"
            aria-label="Collapse navigation"
            className="bansify-icon-circle w-9 h-9"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={2} />
          </button>
        )}
      </div>

      {/* Navigation Pill Items */}
      <nav className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1 no-scrollbar">
        {sections.map((section) => (
          <NavItem
            key={section.id}
            label={section.label}
            icon={section.icon}
            open={isOpen}
            active={activeSection === section.id}
            onClick={() => {
              onSelect(section.id);
              if (drawer) onCloseDrawer();
            }}
          />
        ))}

        <div className="my-2 mx-2 h-px bg-[var(--hairline)]" />

        <NavItem
          label="Settings"
          icon={Settings}
          open={isOpen}
          active={settingsActive}
          onClick={() => {
            onOpenSettings();
            if (drawer) onCloseDrawer();
          }}
        />
      </nav>

      {/* Drawer Footer: Expand toggle (when collapsed) + Bansify Pay-style Profile Card */}
      <div className="pt-3 shrink-0 space-y-2">
        {!isOpen && !drawer && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={onToggleOpen}
              title="Expand navigation"
              aria-label="Expand navigation"
              className="bansify-icon-circle w-10 h-10"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
        )}

        <div
          className={`flex items-center rounded-[22px] bg-[var(--bansify-surface-container)] transition-colors ${
            isOpen ? 'gap-2.5 p-2 pr-2.5' : 'justify-center p-1.5'
          }`}
        >
          <button
            type="button"
            onClick={(event) => onAccount(event.currentTarget)}
            title={email || displayName}
            className="flex flex-1 min-w-0 items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="bs-plus-avatar-wrap">
              <span className="bs-plus-ring" aria-hidden="true" />
              <span className="bs-plus-avatar-core">
                <span className="w-9 h-9 rounded-full overflow-hidden bg-[var(--bansify-primary-container)] text-[var(--bansify-on-primary-container)] flex items-center justify-center text-[13px] font-bold">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    initial
                  )}
                </span>
              </span>
            </span>

            {isOpen && (
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-semibold text-[var(--bansify-on-surface)] truncate">
                  {displayName}
                </span>
                <span className="block text-[11.5px] text-[var(--bansify-on-surface-variant)] truncate">
                  {email || 'Bansify Account'}
                </span>
              </span>
            )}
          </button>

          {isOpen && (
            <button
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
              className="bansify-icon-circle w-9 h-9 bg-[var(--bansify-surface-container-high)]"
            >
              {isDark ? <Sun className="w-4 h-4" strokeWidth={1.9} /> : <Moon className="w-4 h-4" strokeWidth={1.9} />}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};

export default PanelCard;
