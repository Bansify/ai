import React, { useEffect, useMemo, useState } from 'react';
import { Cpu, Check } from 'lucide-react';
import { fetchModels, fetchProviders, type WorkerModel, type WorkerProvider } from '../../services/workerClient';

const PROVIDER_NAMES: Record<string, string> = {
  groq: 'Groq',
  gemini: 'Google Gemini',
  'cloudflare-ai': 'Cloudflare Workers AI',
  zai: 'Z.ai GLM',
  openrouter: 'OpenRouter',
  sambanova: 'SambaNova',
  sarvam: 'Sarvam AI',
};

const PROVIDER_SEALS: Record<string, string> = {
  groq: 'bansify-seal-peach',
  gemini: 'bansify-seal-blue',
  'cloudflare-ai': 'bansify-seal-cyan',
  sambanova: 'bansify-seal-purple',
  openrouter: 'bansify-seal-mint',
  sarvam: 'bansify-seal-rose',
};

type Filter = 'all' | 'free' | 'paid';

/** Live model & provider catalogue in Bansify Pay card-grid style. */
const ModelsView: React.FC<{ selected?: string; onSelect: (id: string | undefined) => void }> = ({
  selected,
  onSelect,
}) => {
  const [models, setModels] = useState<WorkerModel[]>([]);
  const [providers, setProviders] = useState<WorkerProvider[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [m, p] = await Promise.all([fetchModels(), fetchProviders()]);
        if (!cancelled) {
          setModels(m);
          setProviders(p);
        }
      } catch {
        if (!cancelled) setError('Could not load the model catalogue.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredModels = useMemo(() => {
    if (filter === 'free') return models.filter((m) => Boolean(m.is_free));
    if (filter === 'paid') return models.filter((m) => !m.is_free);
    return models;
  }, [models, filter]);

  const groups = useMemo(() => {
    const byProvider = new Map<string, WorkerModel[]>();
    for (const m of filteredModels) {
      const list = byProvider.get(m.provider_id) ?? [];
      list.push(m);
      byProvider.set(m.provider_id, list);
    }
    return Array.from(byProvider.entries());
  }, [filteredModels]);

  const providerById = useMemo(() => new Map(providers.map((p) => [p.id, p])), [providers]);

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[980px] px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center gap-3.5">
          <div className="bansify-seal bansify-seal-cyan w-12 h-12 shrink-0">
            <Cpu className="w-5 h-5" strokeWidth={1.9} />
          </div>
          <div>
            <h1 className="text-[24px] sm:text-[28px] font-semibold leading-tight text-[var(--bansify-on-surface)]">
              Models
            </h1>
            <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)]">
              Pick a specific model or leave routing on Auto for the fastest free option.
            </p>
          </div>
        </div>

        {/* Featured Auto Routing Card (matches pay.bansify.com featured-card) */}
        <div className="rounded-[26px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h2 className="text-[18px] font-semibold text-[var(--bansify-on-surface)]">
              Auto · Best free model
            </h2>
            <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)] max-w-[54ch] leading-relaxed">
              Automatically routes every message to the fastest healthy provider with remaining daily quota.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelect(undefined)}
            className={!selected ? 'bansify-btn-primary shrink-0' : 'bansify-btn-tonal shrink-0'}
          >
            {!selected && <Check className="w-4 h-4" strokeWidth={2.2} />}
            <span>{!selected ? 'Selected' : 'Use Auto'}</span>
          </button>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[19px] font-semibold text-[var(--bansify-on-surface)]">
            Providers
          </h2>
          <div className="flex items-center gap-1.5">
            {(['all', 'free', 'paid'] as Filter[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`min-h-[36px] px-4 rounded-full text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filter === tab
                    ? 'bg-[var(--bansify-primary-container)] text-[var(--bansify-on-primary-container)]'
                    : 'bg-[var(--bansify-surface-container)] text-[var(--bansify-on-surface-variant)] hover:bg-[var(--bansify-surface-container-high)] hover:text-[var(--bansify-on-surface)]'
                }`}
              >
                {tab === 'all' ? 'All models' : tab === 'free' ? 'Free tier' : 'Paid'}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-[20px] border border-[var(--bansify-error)]/35 bg-[var(--bansify-error)]/10 px-4 py-3 text-[13.5px] text-[var(--bansify-error)]">
            {error}
          </div>
        )}
        {loading && (
          <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)]">Loading catalogue…</p>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map(([providerId, list]) => {
            const provider = providerById.get(providerId);
            const sealClass = PROVIDER_SEALS[providerId] ?? 'bansify-seal-surface';
            const remainingPct =
              provider && provider.daily_limit > 0
                ? Math.max(0, Math.min(100, Math.round((provider.remaining_today / provider.daily_limit) * 100)))
                : null;

            return (
              <section
                key={providerId}
                className="rounded-[24px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] overflow-hidden flex flex-col"
              >
                <div className="p-5 pb-4 space-y-3 border-b border-[var(--hairline)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`bansify-seal ${sealClass} w-11 h-11 shrink-0 text-[14px] font-bold`}>
                        <span>{(PROVIDER_NAMES[providerId] ?? providerId).slice(0, 1).toUpperCase()}</span>
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[17px] font-semibold truncate text-[var(--bansify-on-surface)]">
                          {PROVIDER_NAMES[providerId] ?? providerId}
                        </h3>
                        {provider && (
                          <p className="text-[12px] text-[var(--bansify-on-surface-variant)] tabular-nums">
                            {provider.status} · {provider.remaining_today}/{provider.daily_limit} left today
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  {remainingPct !== null && (
                    <div className="h-1.5 w-full rounded-full bg-[var(--bansify-surface-container-highest)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[var(--bansify-primary-container)]"
                        style={{ width: `${remainingPct}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="divide-y divide-[var(--hairline)]">
                  {list.map((m) => {
                    const active = selected === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSelect(m.id)}
                        className={`w-full flex items-center gap-3 px-5 py-3.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--bansify-primary-container)]/14'
                            : 'hover:bg-[var(--bansify-surface-container-high)]'
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-semibold truncate text-[var(--bansify-on-surface)]">
                            {m.display_name}
                          </span>
                          <span className="block text-[12px] text-[var(--bansify-on-surface-variant)] tabular-nums">
                            {m.context_len ? `${Math.round(m.context_len / 1000)}k context` : 'Context unknown'}
                            {m.speed_class ? ` · ${m.speed_class}` : ''}
                            {m.is_free ? ' · free' : ' · paid'}
                          </span>
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                            active
                              ? 'border-[var(--bansify-primary-container)] bg-[var(--bansify-primary-container)] text-[var(--bansify-on-primary-container)]'
                              : 'border-[var(--bansify-outline)]'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ModelsView;
