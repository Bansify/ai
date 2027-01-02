import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Plus, Square, Code2, PenLine, CalendarDays, Bug } from 'lucide-react';
import {
  ChatMsg,
  getConversation,
  listConversations,
  streamChat,
} from '../../../services/workerClient';

interface UiMessage extends ChatMsg {
  id: string;
  cached?: boolean;
  via?: string;
}

const SUGGESTIONS = [
  {
    title: 'Explain this code',
    body: 'Paste a snippet and ask what it does.',
    prompt: 'Explain what this code does, step by step:\n\n',
    icon: Code2,
    seal: 'bansify-seal-blue',
  },
  {
    title: 'Write it better',
    body: 'Turn rough notes into clean writing.',
    prompt: 'Rewrite the following notes as a clear, well-structured paragraph:\n\n',
    icon: PenLine,
    seal: 'bansify-seal-purple',
  },
  {
    title: 'Plan my week',
    body: 'Break a goal into small steps.',
    prompt: 'Help me plan my week. My main goal is ',
    icon: CalendarDays,
    seal: 'bansify-seal-cyan',
  },
  {
    title: 'Debug an error',
    body: 'Describe a failure, find the cause.',
    prompt: 'Here is an error I am seeing. Help me find the root cause:\n\n',
    icon: Bug,
    seal: 'bansify-seal-mint',
  },
];

export default function ChatV2({
  selectedModel,
  requestedConversationId,
  draftPrompt,
  userName,
}: {
  selectedModel?: string;
  requestedConversationId?: string | null;
  draftPrompt?: { id: number; text: string } | null;
  userName?: string;
}) {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        let targetId = requestedConversationId ?? null;
        if (!targetId) {
          const list = await listConversations();
          if (cancelled || list.length === 0) return;
          // Keep empty welcome view on fresh load unless explicitly resumed from History
          if (!requestedConversationId) return;
          targetId = list[0].id;
        }
        const detail = await getConversation(targetId);
        if (cancelled) return;
        setConversationId(detail.conversation.id);
        setMessages(detail.messages.map((m) => ({ id: m.id, role: m.role, content: m.content })));
      } catch {
        // Signed out, offline, or worker unavailable: start with clean welcome view.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [requestedConversationId]);

  useEffect(() => {
    if (!draftPrompt) return;
    setInput(draftPrompt.text);
    inputRef.current?.focus();
  }, [draftPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [input]);

  const startNewChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setConversationId(null);
    setInput('');
    inputRef.current?.focus();
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text || streaming) return;

    setError(null);
    const userMsg: UiMessage = { id: crypto.randomUUID(), role: 'user', content: text };
    const assistantId = crypto.randomUUID();
    const nextHistory = [...messages, userMsg];

    setMessages([...nextHistory, { id: assistantId, role: 'assistant', content: '' }]);
    setInput('');
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamChat({
        messages: nextHistory.map(({ role, content }) => ({ role, content })),
        model: selectedModel,
        conversationId,
        conversationTitle: nextHistory[0]?.content,
        signal: controller.signal,
        onMeta: (meta) => {
          if (meta.conversationId && meta.conversationId !== conversationId) {
            setConversationId(meta.conversationId);
          }
          const via = [meta.provider, meta.model].filter(Boolean).join(' · ');
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, cached: meta.cached, via: via || m.via } : m
            )
          );
        },
        onDelta: (delta) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, content: m.content + delta } : m))
          );
        },
      });
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const code = (err as Error & { code?: string }).code;
        setError(
          code === 'auth_required'
            ? 'Bansify Account se sign in karo, phir dobara bhejo.'
            : (err as Error).message || 'Something went wrong'
        );
      }
    } finally {
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantId && m.content.trim().length === 0))
      );
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const handleStop = () => {
    abortRef.current?.abort();
    setStreaming(false);
  };

  const firstName = userName?.split(' ')[0];

  return (
    <div className="flex h-full flex-col bg-[var(--bansify-surface)] text-[var(--bansify-on-surface)]">
      {/* Compact thread bar with New chat tonal button */}
      {messages.length > 0 && (
        <div className="shrink-0 mx-auto w-full max-w-[820px] flex items-center justify-between px-4 sm:px-6 pt-3 pb-1">
          <span className="truncate text-[13px] font-medium text-[var(--bansify-on-surface-variant)]">
            {conversationId ? 'Active conversation' : 'New chat'}
          </span>
          <button
            type="button"
            onClick={startNewChat}
            className="bansify-btn-tonal min-h-[36px] px-3.5 text-[12.5px]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
            <span>New chat</span>
          </button>
        </div>
      )}

      {/* Transcript / Expressive Welcome */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-[820px] px-4 sm:px-6 py-6 sm:py-8">
          {messages.length === 0 && (
            <div className="flex min-h-[52vh] flex-col justify-center">
              <div className="bansify-seal bansify-seal-primary w-14 h-14 text-[22px] font-bold mb-5">
                <span>B</span>
              </div>

              <h1 className="text-[28px] sm:text-[34px] font-semibold leading-tight tracking-tight text-[var(--bansify-on-surface)]">
                {firstName ? `Namaste, ${firstName}` : 'Namaste'}
              </h1>
              <p className="mt-2 text-[15px] leading-relaxed text-[var(--bansify-on-surface-variant)] max-w-[54ch]">
                Kya jaanna hai? English, Hindi ya Hinglish — jis tarah likhoge, usi tarah jawab milega.
              </p>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {SUGGESTIONS.map((suggestion) => {
                  const Icon = suggestion.icon;
                  return (
                    <button
                      key={suggestion.title}
                      type="button"
                      onClick={() => {
                        setInput(suggestion.prompt);
                        inputRef.current?.focus();
                      }}
                      className="group rounded-[24px] bg-[var(--bansify-surface-container)] hover:bg-[var(--bansify-surface-container-high)] border border-[var(--hairline)] p-5 text-left transition-all duration-150 hover:-translate-y-0.5 cursor-pointer flex items-start gap-3.5"
                    >
                      <span className={`bansify-seal ${suggestion.seal} w-11 h-11 shrink-0`}>
                        <Icon className="w-[19px] h-[19px]" strokeWidth={1.9} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15.5px] font-semibold text-[var(--bansify-on-surface)] leading-snug">
                          {suggestion.title}
                        </span>
                        <span className="mt-1 block text-[13px] text-[var(--bansify-on-surface-variant)] leading-relaxed">
                          {suggestion.body}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-6">
            {messages.map((message, idx) =>
              message.role === 'user' ? (
                <div key={message.id} className="flex justify-end">
                  <div className="max-w-[85%] rounded-[24px] rounded-br-[8px] bg-[var(--bansify-primary-container)] px-5 py-3 text-[15px] leading-relaxed text-[var(--bansify-on-primary-container)]">
                    {message.content}
                  </div>
                </div>
              ) : (
                <div key={message.id} className="w-full rounded-[24px] bg-[var(--bansify-surface-container)] border border-[var(--hairline)] p-5">
                  <div className="whitespace-pre-wrap text-[15px] leading-[1.7] text-[var(--bansify-on-surface)] select-text">
                    {message.content}
                    {streaming && idx === messages.length - 1 && (
                      <span className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[3px] animate-pulse bg-[var(--bansify-primary)] align-baseline" />
                    )}
                  </div>
                  {(message.via || message.cached) && (
                    <div className="mt-3 pt-2.5 border-t border-[var(--hairline)] flex items-center gap-2 text-[12px] text-[var(--bansify-on-surface-variant)]">
                      {message.via && <span>{message.via}</span>}
                      {message.cached && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>cached</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            )}
          </div>

          {error && (
            <div className="mt-5 rounded-[20px] border border-[var(--bansify-error)]/35 bg-[var(--bansify-error)]/10 px-4 py-3 text-[13.5px] text-[var(--bansify-error)]">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Floating Expressive Composer */}
      <div className="shrink-0 px-3.5 sm:px-6 pb-3.5 pt-2">
        <div className="mx-auto w-full max-w-[820px]">
          <div className="flex items-end gap-2 rounded-[28px] border border-[var(--hairline)] bg-[var(--bansify-surface-container)] px-4 py-2 shadow-[var(--shadow-soft)] transition-colors focus-within:border-[var(--bansify-primary)] focus-within:bg-[var(--bansify-surface-container-high)]">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void handleSend();
                }
              }}
              placeholder="Message Bansify AI…"
              className="max-h-[180px] flex-1 resize-none bg-transparent py-2 text-[15px] leading-relaxed text-[var(--bansify-on-surface)] placeholder:text-[var(--bansify-on-surface-variant)] outline-none"
            />
            {streaming ? (
              <button
                type="button"
                onClick={handleStop}
                aria-label="Stop"
                className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bansify-on-surface)] text-[var(--bansify-surface)] cursor-pointer transition-transform active:scale-95"
              >
                <Square className="h-3.5 w-3.5" strokeWidth={2.5} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={!input.trim()}
                aria-label="Send"
                className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bansify-primary-container)] text-[var(--bansify-on-primary-container)] transition-all duration-150 hover:opacity-92 active:scale-95 cursor-pointer disabled:cursor-not-allowed disabled:bg-[var(--bansify-surface-container-highest)] disabled:text-[var(--bansify-on-surface-variant)]"
              >
                <ArrowUp className="h-4 w-4" strokeWidth={2.4} />
              </button>
            )}
          </div>
          <p className="mt-2 text-center text-[11.5px] text-[var(--bansify-on-surface-variant)]">
            Bansify AI galat bhi ho sakta hai — zaroori baat verify kar lena.
          </p>
        </div>
      </div>
    </div>
  );
}
