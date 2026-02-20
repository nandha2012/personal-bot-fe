import { useState } from "react";
import { cn } from "@/lib/utils";
import { cls, variants } from "@/theme";
import { askDriveQuestion } from "@/services/chat.api";

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
      <line x1="22" x2="11" y1="2" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  );
}

export default function ChatPage() {
  const [question, setQuestion] = useState("");
  const [answer,   setAnswer]   = useState<string | null>(null);
  const [sources,  setSources]  = useState<string[]>([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    setLoading(true);
    setError(null);
    setAnswer(null);
    setSources([]);

    try {
      const res = await askDriveQuestion(question.trim());
      setAnswer(res.answer);
      setSources(res.sources ?? []);
    } catch {
      setError("Failed to get an answer. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">

      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className={variants.toolbar}>
        <span className={cn(cls.size.xs, cls.text.muted)}>
          Ask questions about your Drive documents
        </span>
      </div>

      {/* ── Content ─────────────────────────────────────────────────── */}
      <div className={cn("flex-1 overflow-y-auto py-5 max-w-2xl w-full", cls.px.page)}>

        {/* Input row */}
        <form onSubmit={handleSubmit} className="flex gap-2 mb-5">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g. What's in my salary slip for January?"
            disabled={loading}
            className={variants.input}
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className={variants.btn}
          >
            {loading
              ? <span className={cn("w-3 h-3", variants.spinner)} />
              : <SendIcon />}
            {loading ? "Asking…" : "Ask"}
          </button>
        </form>

        {/* Error */}
        {error && (
          <div className={cn("mb-4", variants.errorBanner)}>{error}</div>
        )}

        {/* Answer card */}
        {answer && (
          <div className={variants.card}>
            <div className={variants.cardHeader}>
              <span className={variants.sectionLabel}>Answer</span>
            </div>
            <div className={variants.cardBody}>
              <p className={cn(cls.size.xs, cls.text.primary, "leading-relaxed whitespace-pre-wrap")}>
                {answer}
              </p>
            </div>

            {sources.length > 0 && (
              <div className={variants.cardFooter}>
                <p className={cn("mb-2", variants.sectionLabel)}>Sources</p>
                <ul className="space-y-1">
                  {sources.map((src, i) => (
                    <li key={i} className={cn("flex items-center gap-1.5", cls.size.xs, cls.text.secondary)}>
                      <span className={cn("w-1 h-1 rounded-full shrink-0", cls.bg.skeleton)} />
                      {src}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!answer && !error && !loading && (
          <div className={cn(variants.emptyState.wrap, "py-16")}>
            <p className={variants.emptyState.title}>No results yet</p>
            <p className={variants.emptyState.subtitle}>Ask a question about your Drive files above.</p>
          </div>
        )}
      </div>
    </div>
  );
}
