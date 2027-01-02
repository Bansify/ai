import React from 'react';
import { ShieldCheck, ArrowRight, Eye } from 'lucide-react';
import { isDemoHostEligible } from '../lib/demoMode';

const ACCOUNTS_URL =
  (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_BANSIFY_ACCOUNTS_URL ||
  'https://accounts.bansify.com';

interface LoginScreenProps {
  onSuccess?: () => void;
  onEnterDemo?: () => void;
}

export default function LoginScreen({ onEnterDemo }: LoginScreenProps) {
  const canPreviewDemo = isDemoHostEligible() && typeof onEnterDemo === 'function';

  const handleBansifyAccounts = () => {
    const redirectUri = encodeURIComponent(window.location.origin);
    window.location.href = `${ACCOUNTS_URL}/login?redirect=${redirectUri}`;
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[var(--bansify-surface)] text-[var(--bansify-on-surface)] p-4 sm:p-6">
      <div className="w-full max-w-[440px] rounded-[28px] bg-[var(--bansify-surface-container-low)] border border-[var(--hairline)] p-7 sm:p-8 shadow-[var(--shadow-soft)] space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="bansify-seal bansify-seal-primary w-16 h-16 text-[24px] font-bold">
            <span>B</span>
          </div>
          <div className="space-y-1.5">
            <h1 className="text-[26px] font-bold tracking-tight leading-tight text-[var(--bansify-on-surface)]">
              <span className="text-[var(--bansify-primary)]">Bansify</span> AI
            </h1>
            <p className="text-[14px] leading-relaxed text-[var(--bansify-on-surface-variant)] max-w-[34ch] mx-auto">
              Sign in with your Bansify Account to sync chats, models, and your workspace across devices.
            </p>
          </div>
        </div>

        <div className="rounded-[22px] bg-[var(--bansify-surface-container)] p-4 flex items-start gap-3">
          <div className="bansify-seal bansify-seal-purple w-10 h-10 shrink-0">
            <ShieldCheck className="w-5 h-5" strokeWidth={1.85} />
          </div>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold text-[var(--bansify-on-surface)]">
              One Bansify Account
            </p>
            <p className="text-[12.5px] leading-snug text-[var(--bansify-on-surface-variant)] mt-0.5">
              Same single sign-on as Bansify Mail, Drive, Meet, and Pay.
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleBansifyAccounts}
            className="bansify-btn-primary w-full"
          >
            <span>Continue with Bansify Accounts</span>
            <ArrowRight className="w-4 h-4" strokeWidth={2} />
          </button>

          {canPreviewDemo && (
            <button
              type="button"
              onClick={onEnterDemo}
              className="bansify-btn-tonal w-full min-h-[44px]"
            >
              <Eye className="w-4 h-4" strokeWidth={1.9} />
              <span>Preview full UI (demo mode)</span>
            </button>
          )}
        </div>

        <div className="pt-2 border-t border-[var(--hairline)] flex items-center justify-center gap-3 text-[12px] text-[var(--bansify-on-surface-variant)]">
          <a
            href="https://accounts.bansify.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--bansify-primary)] transition-colors"
          >
            Accounts
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://pay.bansify.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--bansify-primary)] transition-colors"
          >
            Bansify Pay
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://bansify.com"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--bansify-primary)] transition-colors"
          >
            Bansify
          </a>
        </div>
      </div>

      {canPreviewDemo && (
        <p className="mt-4 max-w-[400px] text-center text-[12px] text-[var(--bansify-on-surface-variant)]">
          Demo preview option appears only in non-production environments and is disabled on live Bansify domains.
        </p>
      )}
    </div>
  );
}
