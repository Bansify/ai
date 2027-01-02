import React, { useEffect, useMemo, useState } from 'react';
import { Trash2, MessageSquare, RefreshCw, Search, History, ArrowRight } from 'lucide-react';
import {
  listConversations,
  getConversation,
  deleteConversation,
  type RemoteConversation,
  type RemoteMessage,
} from '../../services/workerClient';

function formatTimestamp(ts?: number): string {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

/** Saved conversations from D1 (or preview store in AI Studio demo mode). */
const HistoryView: React.FC<{ onResume: (id: string) => void; searchQuery?: string }> = ({
  onResume,
  searchQuery,
}) => {
  const [items, setItems] = useState<RemoteConversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState(searchQuery ?? '');
  const [openId, setOpenId] = useState<string | null>(null);
  const [messages, setMessages] = useState<RemoteMessage[]>([]);

  useEffect(() => {
    if (typeof searchQuery === 'string') {
      setQuery(searchQuery);
    }
  }, [searchQuery]);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await listConversations();
      setItems(list);
      if (list.length > 0 && !openId) {
        void open(list[0].id);
      }
    } catch {
      setError('Could not load your conversations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? items.filter(
          (c) =>
            (c.title ?? '').toLowerCase().includes(q) ||
            (c.preview ?? '').toLowerCase().includes(q)
        )
      : items;
  }, [items, query]);

  const open = async (id: string) => {
    setOpenId(id);
    setMessages([]);
    try {
      const detail = await getConversation(id);
      setMessages(detail?.messages ?? []);
    } catch {
      setError('Could not open that conversation.');
    }
  };

  const remove = async (id: string) => {
    setItems((list) => list.filter((c) => c.id !== id));
    if (openId === id) {
      setOpenId(null);
      setMessages([]);
    }
    try {
      await deleteConversation(id);
    } catch {
      setError('Could not delete that conversation.');
      void load();
    }
  };

  const activeConv = items.find((c) => c.id === openId) ?? null;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-[980px] px-4 sm:px-6 py-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="bansify-seal bansify-seal-purple w-12 h-12 shrink-0">
              <History className="w-5 h-5" strokeWidth={1.9} />
            </div>
            <div className="min-w-0">
              <h1 className="text-[24px] sm:text-[28px] font-semibold leading-tight text-[var(--bansify-on-surface)]">
                History
              </h1>
              <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)] truncate">
                Search, inspect, and continue conversations synced to your account.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={load}
            title="Refresh"
            aria-label="Refresh conversations"
            className="bansify-icon-circle w-10 h-10 bg-[var(--bansify-surface-container)]"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} strokeWidth={1.9} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex items-center gap-2.5 min-h-[50px] rounded-full border border-[var(--hairline)] bg-[var(--bansify-surface-container)] px-4 focus-within:border-[var(--bansify-primary)]">
          <Search className="w-4 h-4 text-[var(--bansify-on-surface-variant)] shrink-0" strokeWidth={1.9} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search conversations…"
            className="flex-1 min-w-0 bg-transparent text-[14.5px] text-[var(--bansify-on-surface)] placeholder:text-[var(--bansify-on-surface-variant)] outline-none"
          />
        </div>

        {error && (
          <div className="rounded-[20px] border border-[var(--bansify-error)]/35 bg-[var(--bansify-error)]/10 px-4 py-3 text-[13.5px] text-[var(--bansify-error)]">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Conversation List Card */}
          <div className="lg:col-span-5 rounded-[26px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] overflow-hidden">
            {!loading && filtered.length === 0 && !error && (
              <p className="p-6 text-[13.5px] text-[var(--bansify-on-surface-variant)]">
                No saved conversations yet.
              </p>
            )}
            <div className="divide-y divide-[var(--hairline)]">
              {filtered.map((c) => {
                const selected = openId === c.id;
                return (
                  <div
                    key={c.id}
                    onClick={() => void open(c.id)}
                    className={`flex items-center gap-3 px-4 py-3.5 cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[var(--bansify-primary-container)]/15'
                        : 'hover:bg-[var(--bansify-surface-container-high)]'
                    }`}
                  >
                    <span
                      className={`bansify-seal w-10 h-10 shrink-0 ${
                        selected ? 'bansify-seal-primary' : 'bansify-seal-surface'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4" strokeWidth={1.9} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-semibold truncate text-[var(--bansify-on-surface)]">
                        {c.title || 'Untitled chat'}
                      </span>
                      <span className="block text-[12px] text-[var(--bansify-on-surface-variant)] truncate tabular-nums">
                        {formatTimestamp(c.updated_at || c.created_at)}
                      </span>
                    </span>
                    <button
                      type="button"
                      title="Delete"
                      aria-label="Delete conversation"
                      onClick={(e) => {
                        e.stopPropagation();
                        void remove(c.id);
                      }}
                      className="bansify-icon-circle w-8 h-8 bg-transparent hover:text-[var(--bansify-error)]"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.85} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Preview Panel */}
          <div className="lg:col-span-7 rounded-[26px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-5 space-y-4">
            {!openId ? (
              <p className="py-10 text-center text-[14px] text-[var(--bansify-on-surface-variant)]">
                Pick a conversation to read it.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--hairline)]">
                  <div className="min-w-0">
                    <h2 className="text-[17px] font-semibold truncate text-[var(--bansify-on-surface)]">
                      {activeConv?.title || 'Conversation'}
                    </h2>
                    {activeConv?.model_id && (
                      <p className="text-[12px] text-[var(--bansify-on-surface-variant)]">
                        {activeConv.model_id}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onResume(openId)}
                    className="bansify-btn-primary min-h-[40px] px-4 text-[13px]"
                  >
                    <span>Continue in Chat</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>

                <div className="space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id ?? `${m.role}-${m.created_at}`}
                      className={`rounded-[20px] p-4 ${
                        m.role === 'user'
                          ? 'bg-[var(--bansify-surface-container-high)]'
                          : 'bg-[var(--bansify-surface-container-low)] border border-[var(--hairline)]'
                      }`}
                    >
                      <p className="text-[12px] font-semibold text-[var(--bansify-primary)]">
                        {m.role === 'user' ? 'You' : 'Bansify AI'}
                      </p>
                      <p className="mt-1.5 text-[14px] leading-relaxed whitespace-pre-wrap text-[var(--bansify-on-surface)] select-text">
                        {m.content}
                      </p>
                    </div>
                  ))}
                  {messages.length === 0 && (
                    <p className="text-[13.5px] text-[var(--bansify-on-surface-variant)]">
                      This conversation has no messages.
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryView;
