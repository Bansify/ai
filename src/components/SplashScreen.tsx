import React from "react";

interface SplashScreenProps {
  status: string;
  accentColor?: string;
  isDarkActive?: boolean;
}

/**
 * Startup screen aligned with Bansify Accounts and Bansify Pay:
 * scallop seal brand mark, Space Grotesk wordmark, and subtle indeterminate bar.
 */
export default function SplashScreen({ status }: SplashScreenProps) {
  return (
    <div className="fixed inset-0 z-50 flex h-screen w-screen flex-col items-center justify-center gap-4 select-none overflow-hidden bg-[var(--bansify-surface)] text-[var(--bansify-on-surface)]">
      <div className="bansify-seal bansify-seal-primary w-20 h-20 text-[30px] font-bold">
        <span>B</span>
      </div>

      <p className="text-[22px] font-bold tracking-tight">
        <span className="text-[var(--bansify-primary)]">Bansify</span>{" "}
        <span className="text-[var(--bansify-on-surface)]">AI</span>
      </p>

      <div className="h-[3px] w-44 overflow-hidden rounded-full bg-[var(--bansify-surface-container-highest)]">
        <div className="h-full w-1/3 animate-[loading_1.2s_ease-in-out_infinite] rounded-full bg-[var(--bansify-primary-container)]" />
      </div>

      <p className="max-w-md px-6 text-center text-[12.5px] text-[var(--bansify-on-surface-variant)]">
        {status}
      </p>
    </div>
  );
}
