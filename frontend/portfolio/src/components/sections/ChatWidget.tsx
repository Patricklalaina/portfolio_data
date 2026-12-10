import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageSquare, X, Send, Loader2, Sparkles } from "lucide-react";
import { apiUrl } from "@/lib/api-base";

type Message = { role: "user" | "assistant"; content: string };

// The assistant itself replies in the visitor's language; these only cover the
// surrounding UI chrome so the widget doesn't look half-translated.
const COPY = {
  fr: {
    open: "Discuter avec l'assistant",
    title: "Assistant",
    subtitle: "Posez vos questions sur mon parcours",
    placeholder: "Votre question…",
    send: "Envoyer",
    close: "Fermer",
    intro:
      "Bonjour ! Je réponds aux questions sur le parcours, les projets et les compétences de Patrick. Que souhaitez-vous savoir ?",
    error: "Une erreur est survenue. Veuillez réessayer.",
    suggestions: ["Quels sont ses projets en data science ?", "Quelle est son expérience ?"],
  },
  en: {
    open: "Chat with the assistant",
    title: "Assistant",
    subtitle: "Ask about my background",
    placeholder: "Your question…",
    send: "Send",
    close: "Close",
    intro:
      "Hi! I answer questions about Patrick's background, projects and skills. What would you like to know?",
    error: "Something went wrong. Please try again.",
    suggestions: ["What are his data science projects?", "What is his experience?"],
  },
} as const;

function detectLocale(): "fr" | "en" {
  if (typeof navigator === "undefined") return "en";
  return navigator.language?.toLowerCase().startsWith("fr") ? "fr" : "en";
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locale] = useState<"fr" | "en">(detectLocale);

  const t = COPY[locale];
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isSending]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function send(text: string) {
    const question = text.trim();
    if (!question || isSending) return;

    setInput("");
    setError(null);
    setIsSending(true);

    const nextMessages: Message[] = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);

    try {
      const res = await fetch(apiUrl("/api/portfolio/chat"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Send prior turns so follow-up questions keep their context.
        body: JSON.stringify({ message: question, history: messages }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data?.error || t.error);
        return;
      }
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch {
      setError(t.error);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      {/* Launcher */}
      <motion.button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? t.close : t.open}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1 }}
        className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full flex items-center justify-center bg-primary text-primary-foreground shadow-lg hover:opacity-90 transition-opacity"
      >
        {isOpen ? <X className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-24 right-6 z-40 w-[calc(100vw-3rem)] max-w-sm h-[32rem] max-h-[calc(100vh-8rem)] flex flex-col rounded-3xl overflow-hidden border border-border bg-background shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-secondary">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-9 w-9 shrink-0 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-foreground leading-tight">{t.title}</p>
                  <p className="text-xs text-muted-foreground truncate">{t.subtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t.close}
                className="h-8 w-8 rounded-full grid place-items-center text-muted-foreground hover:bg-background hover:text-foreground transition-colors shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {messages.length === 0 && (
                <>
                  <div className="mr-auto max-w-[90%] rounded-2xl rounded-bl-md bg-secondary px-4 py-3 text-sm text-foreground leading-relaxed">
                    {t.intro}
                  </div>
                  <div className="flex flex-col gap-2 pt-1">
                    {t.suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => send(s)}
                        className="self-start text-left text-sm font-semibold rounded-full border border-border px-4 py-2 hover:bg-secondary transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {messages.map((m, i) => (
                <div
                  key={i}
                  className={
                    // whitespace-pre-wrap keeps the assistant's line breaks, which is
                    // what turns its "→ item" lines into an actual list on screen.
                    m.role === "user"
                      ? "ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary text-primary-foreground px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words"
                      : "mr-auto max-w-[85%] rounded-2xl rounded-bl-md bg-secondary px-4 py-2.5 text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words"
                  }
                >
                  {m.content}
                </div>
              ))}

              {isSending && (
                <div className="mr-auto flex items-center gap-2 rounded-2xl rounded-bl-md bg-secondary px-4 py-2.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                  <span className="text-sm text-muted-foreground">…</span>
                </div>
              )}

              {error && (
                <div className="mr-auto max-w-[85%] rounded-2xl bg-destructive/10 px-4 py-2.5 text-sm text-destructive">
                  {error}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex items-center gap-2 p-3"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.placeholder}
                maxLength={500}
                disabled={isSending}
                className="flex-1 min-w-0 rounded-full bg-secondary border border-transparent px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary transition-colors disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label={t.send}
                className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
