/**
 * Isolated Preview / Demo Mode for AI Studio and local development.
 *
 * SAFETY CONTRACT:
 * - On any production Bansify domain (`bansify.com` or `*.bansify.com`), this
 *   module ALWAYS returns `false` — no env var, flag, or query param can bypass it.
 * - On non-production preview hosts (AI Studio `*.run.app`, `localhost`,
 *   `127.0.0.1`, Vite DEV server, or explicit `VITE_DEMO_MODE=true`), preview
 *   mode shows the complete Bansify AI workspace with sample catalog, history,
 *   and simulated streaming replies so the UI can be inspected without a live
 *   `.bansify.com` session cookie.
 */

import type { BansifySession } from './bansifySession';
import type { RemoteConversation, RemoteMessage, WorkerModel, WorkerProvider } from '../services/workerClient';

const DEMO_DISABLED_KEY = 'bansify_ai_demo_disabled';

function isProductionBansifyHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return host === 'bansify.com' || host.endsWith('.bansify.com');
}

function isKnownPreviewHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname.toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host.endsWith('.run.app') ||
    host.endsWith('.googleusercontent.com') ||
    host.endsWith('.webcontainer.io') ||
    host.endsWith('.stackblitz.io') ||
    host.endsWith('.local')
  );
}

/**
 * True only when the current environment is eligible to offer preview/demo mode.
 * Always false on production `*.bansify.com` domains.
 */
export function isDemoHostEligible(): boolean {
  if (typeof window === 'undefined') return false;
  if (isProductionBansifyHost()) return false;

  const env = (import.meta as unknown as { env?: Record<string, string | boolean> }).env;
  if (env?.VITE_DEMO_MODE === 'false') return false;
  if (env?.VITE_DEMO_MODE === 'true') return true;
  if (env?.DEV === true) return true;
  return isKnownPreviewHost();
}

/**
 * True when preview/demo mode is actively enabled for this browser session.
 * Always false on production `*.bansify.com` domains.
 */
export function isDemoMode(): boolean {
  if (!isDemoHostEligible()) return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('demo') === '0' || params.get('demo') === 'false') return false;
    if (params.get('demo') === '1' || params.get('demo') === 'true') return true;
    return window.sessionStorage.getItem(DEMO_DISABLED_KEY) !== '1';
  } catch {
    return true;
  }
}

export function setDemoModeDisabled(disabled: boolean): void {
  if (typeof window === 'undefined' || isProductionBansifyHost()) return;
  try {
    if (disabled) {
      window.sessionStorage.setItem(DEMO_DISABLED_KEY, '1');
    } else {
      window.sessionStorage.removeItem(DEMO_DISABLED_KEY);
    }
  } catch {
    // ignore storage restrictions
  }
}

export const DEMO_SESSION: BansifySession = {
  authenticated: true,
  activeId: 'demo-aarav',
  authuser: 0,
  user: {
    id: 'demo-aarav',
    authuser: 0,
    username: 'aarav',
    name: 'Aarav Sharma',
    firstName: 'Aarav',
    lastName: 'Sharma',
    email: 'aarav@bansify.com',
    avatarUrl: null,
  },
  accounts: [
    {
      id: 'demo-aarav',
      authuser: 0,
      username: 'aarav',
      name: 'Aarav Sharma',
      email: 'aarav@bansify.com',
      avatarUrl: null,
    },
    {
      id: 'demo-studio',
      authuser: 1,
      username: 'bansify.dev',
      name: 'Bansify Studio',
      email: 'studio@bansify.com',
      avatarUrl: null,
    },
  ],
};

export const DEMO_PROVIDERS: WorkerProvider[] = [
  { id: 'groq', name: 'Groq', status: 'healthy', priority: 100, daily_limit: 1000, used_today: 184, remaining_today: 816 },
  { id: 'gemini', name: 'Google Gemini', status: 'healthy', priority: 90, daily_limit: 500, used_today: 72, remaining_today: 428 },
  { id: 'cloudflare-ai', name: 'Cloudflare Workers AI', status: 'healthy', priority: 80, daily_limit: 1000, used_today: 241, remaining_today: 759 },
  { id: 'sambanova', name: 'SambaNova', status: 'healthy', priority: 70, daily_limit: 250, used_today: 38, remaining_today: 212 },
  { id: 'openrouter', name: 'OpenRouter', status: 'healthy', priority: 60, daily_limit: 50, used_today: 11, remaining_today: 39 },
  { id: 'sarvam', name: 'Sarvam AI', status: 'healthy', priority: 40, daily_limit: 200, used_today: 19, remaining_today: 181 },
];

export const DEMO_MODELS: WorkerModel[] = [
  { id: 'groq/llama-3.3-70b-versatile', provider_id: 'groq', model_id: 'llama-3.3-70b-versatile', display_name: 'Llama 3.3 70B Versatile', context_len: 128000, speed_class: 'ultra-fast', is_free: 1 },
  { id: 'groq/qwen-qwq-32b', provider_id: 'groq', model_id: 'qwen-qwq-32b', display_name: 'Qwen QwQ 32B Reasoning', context_len: 128000, speed_class: 'fast', is_free: 1 },
  { id: 'gemini/gemini-2.5-flash-lite', provider_id: 'gemini', model_id: 'gemini-2.5-flash-lite', display_name: 'Gemini 2.5 Flash-Lite', context_len: 1000000, speed_class: 'fast', is_free: 1 },
  { id: 'gemini/gemini-2.5-flash', provider_id: 'gemini', model_id: 'gemini-2.5-flash', display_name: 'Gemini 2.5 Flash', context_len: 1000000, speed_class: 'balanced', is_free: 1 },
  { id: 'cf/llama-3.1-8b-instruct', provider_id: 'cloudflare-ai', model_id: '@cf/meta/llama-3.1-8b-instruct', display_name: 'Llama 3.1 8B Edge', context_len: 32000, speed_class: 'instant', is_free: 1 },
  { id: 'cf/deepseek-r1-distill', provider_id: 'cloudflare-ai', model_id: '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b', display_name: 'DeepSeek R1 Distill 32B', context_len: 64000, speed_class: 'balanced', is_free: 1 },
  { id: 'sambanova/llama-3.3-70b', provider_id: 'sambanova', model_id: 'Meta-Llama-3.3-70B-Instruct', display_name: 'Llama 3.3 70B Instruct', context_len: 128000, speed_class: 'fast', is_free: 1 },
  { id: 'openrouter/deepseek-chat-free', provider_id: 'openrouter', model_id: 'deepseek/deepseek-chat:free', display_name: 'DeepSeek V3 Free', context_len: 64000, speed_class: 'balanced', is_free: 1 },
  { id: 'sarvam/sarvam-m', provider_id: 'sarvam', model_id: 'sarvam-m', display_name: 'Sarvam M (Indic)', context_len: 32000, speed_class: 'balanced', is_free: 0 },
];

const now = Date.now();
const hour = 3600 * 1000;

interface DemoStoreEntry {
  conversation: RemoteConversation;
  messages: RemoteMessage[];
}

const demoConversationsStore: DemoStoreEntry[] = [
  {
    conversation: {
      id: 'demo-conv-1',
      title: 'Bansify Pay & Accounts UI System',
      preview: 'Space Grotesk typography, #4b46c8 primary container, soft tonal cards...',
      model_id: 'gemini/gemini-2.5-flash',
      created_at: now - 3 * hour,
      updated_at: now - 25 * 60 * 1000,
    },
    messages: [
      { id: 'm1', role: 'user', content: 'Bansify AI ko Bansify Pay aur Accounts jaisa Material 3 Expressive look kaise dein?', created_at: now - 3 * hour },
      {
        id: 'm2',
        role: 'assistant',
        content:
          'Bilkul! Exact design language match karne ke liye teen core tokens follow karo:\n\n1. **Unified Font**: Pure app me sirf `Space Grotesk` (400–700) use karo — headings, body, navigation aur metadata sab me.\n2. **Surface & Accent Tokens**: Dark mode me `#121118` canvas ke upar `#1b1a22` drawer aur `#201e28` cards rakho. Primary action ke liye `#4b46c8` aur light accent `#c2c0ff`.\n3. **Geometry**: Pill navigation items (`rounded-full`), rounded-[24px] bento cards, aur scallop seal icons — bilkul Pay aur Accounts ke shell jaisa.',
        created_at: now - 2.95 * hour,
      },
    ],
  },
  {
    conversation: {
      id: 'demo-conv-2',
      title: 'Cloudflare Worker fallback routing',
      preview: 'Groq first, then Gemini Flash-Lite, then Workers AI edge fallback...',
      model_id: 'groq/llama-3.3-70b-versatile',
      created_at: now - 26 * hour,
      updated_at: now - 14 * hour,
    },
    messages: [
      { id: 'm3', role: 'user', content: 'Summarize our free-tier provider failover priority in Bansify AI Worker.', created_at: now - 26 * hour },
      {
        id: 'm4',
        role: 'assistant',
        content:
          'The worker ranks healthy providers by priority and remaining daily quota:\n\n- **Groq** (~1,000 req/day): Ultra-fast first hop for Llama 3.3 70B.\n- **Google Gemini Flash-Lite** (~500 req/day): Strong fallback with 1M context.\n- **Cloudflare Workers AI**: Zero-hop edge fallback when external quotas dip.\n- **Sarvam AI**: Manual selection for Hindi and Indic-first responses.',
        created_at: now - 25.9 * hour,
      },
    ],
  },
  {
    conversation: {
      id: 'demo-conv-3',
      title: 'Weekly launch checklist',
      preview: 'Verify TWA build, assetlinks.json, and cache TTL rules...',
      model_id: 'gemini/gemini-2.5-flash-lite',
      created_at: now - 72 * hour,
      updated_at: now - 48 * hour,
    },
    messages: [
      { id: 'm5', role: 'user', content: 'Make a short launch checklist for Bansify AI web + Android TWA.', created_at: now - 72 * hour },
      {
        id: 'm6',
        role: 'assistant',
        content:
          'Here is a crisp release checklist:\n\n- Verify `npm run lint` and `npm run build` pass cleanly.\n- Confirm `public/.well-known/assetlinks.json` matches the release signing fingerprint.\n- Test sign-in cookie flow on `ai.bansify.com/api/v1/me`.\n- Confirm preview/demo mode stays strictly inactive on `*.bansify.com`.',
        created_at: now - 71.9 * hour,
      },
    ],
  },
];

export function listDemoConversations(): RemoteConversation[] {
  return [...demoConversationsStore]
    .sort((a, b) => b.conversation.updated_at - a.conversation.updated_at)
    .map((entry) => ({ ...entry.conversation }));
}

export function getDemoConversation(id: string): { conversation: RemoteConversation; messages: RemoteMessage[] } | null {
  const found = demoConversationsStore.find((entry) => entry.conversation.id === id);
  if (!found) return null;
  return {
    conversation: { ...found.conversation },
    messages: found.messages.map((m) => ({ ...m })),
  };
}

export function deleteDemoConversation(id: string): void {
  const idx = demoConversationsStore.findIndex((entry) => entry.conversation.id === id);
  if (idx >= 0) demoConversationsStore.splice(idx, 1);
}

export function buildDemoReply(prompt: string, modelId?: string): { text: string; provider: string; model: string } {
  const selected = DEMO_MODELS.find((m) => m.id === modelId) ?? DEMO_MODELS[0];
  const lower = prompt.toLowerCase();
  const isHindi =
    /kaise|kya|bhai|bro|hai|nahi|karo|bata|achha|namaste|hindi|hinglish|chahiye|dikhe|mera|meri|hum/.test(lower);

  const body = isHindi
    ? `Ye AI Studio **Preview Mode** reply hai — production (\`ai.bansify.com\`) par iska zero asar hai.\n\nAapne pucha: "${prompt.slice(0, 140)}"\n\nLive app me yahi message Cloudflare Worker ke through **${selected.display_name}** ko jayega aur real D1 history me save hoga. Aap abhi **History**, **Models**, **Studio**, **Library**, **Scheduled** aur **Settings** sab explore kar sakte ho.`
    : `This is a simulated **Preview Mode** response inside AI Studio — production (\`ai.bansify.com\`) is completely unaffected.\n\nYou asked: "${prompt.slice(0, 140)}"\n\nOn the live deployment, this streams directly from the Cloudflare Worker via **${selected.display_name}** and syncs to your Bansify Account. Feel free to explore **History**, **Models**, **Studio**, **Library**, **Scheduled**, and **Settings** in the meantime.`;

  return {
    text: body,
    provider: selected.provider_id,
    model: selected.model_id,
  };
}
