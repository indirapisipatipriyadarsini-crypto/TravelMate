import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Compass, MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import { apiFetch } from '../lib/api.ts';
import { formatCurrency } from '../lib/format.ts';

interface RecommendedPackage {
  id: number;
  slug: string;
  title: string;
  country: string;
  location: string;
  durationDays: number;
  durationNights: number;
  pricePerPerson: number;
  imageUrl: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  packages?: RecommendedPackage[];
}

interface TravelPlannerChatProps {
  onNavigate: (path: string) => void;
  onBookPackageId: (destinationId: number) => void;
}

const STARTER_PROMPTS = [
  'Plan a 6-day itinerary in Japan under ₹1,50,000',
  'Best island countries to visit in December',
  'Compare Switzerland vs Norway for a summer mountain trip',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to TravelMate Vacation Planner. Ask me to plan a day-by-day itinerary, compare any of our 195 countries, or estimate a holiday budget in INR.',
};

export function TravelPlannerChat({ onNavigate, onBookPackageId }: TravelPlannerChatProps) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [open, messages, sending]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError('');
    setSending(true);

    try {
      const data = await apiFetch<{ reply: string; recommendedPackages: RecommendedPackage[] }>(
        '/api/ai/plan',
        {
          method: 'POST',
          body: JSON.stringify({
            messages: nextHistory
              .filter((m) => m.id !== 'welcome')
              .map((m) => ({ role: m.role, text: m.text })),
          }),
        }
      );

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        packages: data.recommendedPackages,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Vacation Planner.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open TravelMate AI Vacation Planner"
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white shadow-lg border border-sky-600 inline-flex items-center gap-2.5 text-sm font-semibold transition-transform duration-150 hover:-translate-y-0.5"
        >
          <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">AI Trip Planner</span>
        </button>
      ) : (
        <section
          aria-label="TravelMate AI Vacation Planner"
          className="w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[82vh] bg-white border border-slate-200 rounded-xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Compass className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold truncate">AI Vacation Planner</h2>
                <p className="text-[11px] text-slate-300 truncate">195 countries · Instant itineraries</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Reset conversation"
                title="New chat"
                onClick={() => {
                  setMessages([INITIAL_MESSAGE]);
                  setError('');
                }}
                className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Close AI Vacation Planner"
                onClick={() => setOpen(false)}
                className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-sky-700 text-white'
                      : 'bg-white border border-slate-200 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.packages && msg.packages.length > 0 && (
                  <div className="mt-2.5 w-full space-y-2">
                    <span className="block text-[11px] font-semibold text-slate-500">
                      Matching TravelMate Packages
                    </span>
                    {msg.packages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">{pkg.title}</div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {pkg.country} · {pkg.durationNights}N/{pkg.durationDays}D ·{' '}
                            <span className="font-semibold text-slate-800 tabular-nums">
                              {formatCurrency(pkg.pricePerPerson)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onNavigate(`/destinations/${pkg.slug}`);
                            }}
                            className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              onBookPackageId(pkg.id);
                            }}
                            className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded"
                          >
                            Book
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {messages.length === 1 && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-semibold text-slate-500">Try asking:</p>
                <div className="flex flex-col gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="text-left text-xs text-sky-800 bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50/50 rounded-lg px-3 py-2 transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sending && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-500">
                  Planning your itinerary...
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800">
                {error}
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about any country, visa season, or budget..."
              aria-label="Ask the AI Vacation Planner"
              maxLength={800}
              className="flex-1 h-10 px-3 text-sm bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="h-10 w-10 inline-flex items-center justify-center bg-sky-700 hover:bg-sky-800 disabled:opacity-50 text-white rounded-lg transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
