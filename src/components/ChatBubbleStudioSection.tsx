import { useState } from 'react';
import { CheckCheck, MessageCircle, Send } from 'lucide-react';
import { M3ColorScheme } from '../utils/m3Color';

interface ChatBubbleStudioSectionProps {
  scheme: M3ColorScheme;
  onTriggerSnackbar: (msg: string) => void;
}

interface ChatMsg {
  id: string;
  sender: 'in' | 'out';
  text: string;
  time: string;
  reaction?: string;
}

export function ChatBubbleStudioSection({
  scheme,
  onTriggerSnackbar,
}: ChatBubbleStudioSectionProps) {
  const [messages, setMessages] = useState<ChatMsg[]>([
    { id: 'm1', sender: 'in', text: 'Did you test the new dark surface elevation?', time: '9:40 AM', reaction: '👍' },
    { id: 'm2', sender: 'out', text: 'Yes! OLED contrast looks super crisp on Pixel.', time: '9:41 AM' },
  ]);
  const [draft, setDraft] = useState('');
  const [typingOn, setTypingOn] = useState(true);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}`, sender: 'out', text: clean, time: 'Now' },
    ]);
    setDraft('');
    onTriggerSnackbar('Sent message in bubble preview');
  };

  return (
    <section className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-4 h-4 text-neutral-500" />
          <div>
            <h2 className="font-display text-sm font-semibold text-neutral-900 dark:text-neutral-100">
              Chat &amp; Messaging Bubble Studio
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Test incoming/outgoing bubble contrast, reaction pills, read receipts, and typing dots live.
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-pressed={typingOn}
          onClick={() => setTypingOn((t) => !t)}
          className="m3-spring-fast px-3 h-8 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
        >
          Typing Dots: {typingOn ? 'On' : 'Off'}
        </button>
      </div>

      <div
        className="rounded-2xl border border-black/10 dark:border-white/10 p-4 space-y-3 max-w-xl"
        style={{ backgroundColor: scheme.surfaceContainerLow, color: scheme.onSurface }}
      >
        <div className="space-y-2.5">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'out' ? 'items-end' : 'items-start'}`}
            >
              <div
                className="relative px-3.5 py-2.5 text-xs max-w-[82%] animate-m3-enter"
                style={{
                  backgroundColor:
                    m.sender === 'out' ? scheme.primaryContainer : scheme.surfaceContainerHighest,
                  color:
                    m.sender === 'out' ? scheme.onPrimaryContainer : scheme.onSurface,
                  borderRadius:
                    m.sender === 'out' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                }}
              >
                {m.text}
                {m.reaction && (
                  <button
                    type="button"
                    aria-label="Toggle reaction"
                    onClick={() => onTriggerSnackbar('Toggled message reaction')}
                    className="ml-2 px-1.5 py-0.5 rounded-full text-[10px] bg-black/10 cursor-pointer"
                  >
                    {m.reaction}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1 mt-0.5 px-1 text-[10px] opacity-60">
                <span>{m.time}</span>
                {m.sender === 'out' && <CheckCheck className="w-3 h-3" style={{ color: scheme.primary }} />}
              </div>
            </div>
          ))}

          {typingOn && (
            <div
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-2xl"
              style={{ backgroundColor: scheme.surfaceContainerHighest }}
              aria-label="Typing indicator"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-65 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-65 animate-bounce [animation-delay:120ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-65 animate-bounce [animation-delay:240ms]" />
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="flex items-center gap-2 pt-2 border-t border-black/10 dark:border-white/10">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a test message..."
            className="flex-1 h-9 px-3.5 rounded-full text-xs outline-none"
            style={{ backgroundColor: scheme.surfaceContainerHigh, color: scheme.onSurface }}
          />
          <button
            type="submit"
            aria-label="Send test message"
            className="m3-spring-fast m3-spring-press w-9 h-9 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: scheme.primary, color: scheme.onPrimary }}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
