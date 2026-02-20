import { useState, useEffect, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { cls, variants } from "@/theme";
import { getGmailMessages, type GmailMessage, type GmailMessagePage } from "@/services/gmail.api";
import { isAuthenticated } from "@/utils/auth";

const PAGE_SIZE   = 20;
const DEBOUNCE_MS = 350;

/* ── Helpers ──────────────────────────────────────────────────────── */

/** Extract display name from "Name <email>" or return the raw string */
function parseSender(from: string): { name: string; email: string } {
  const match = from.match(/^(.*?)\s*<(.+?)>$/);
  if (match) return { name: match[1].trim() || match[2], email: match[2] };
  return { name: from, email: from };
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Format RFC-2822 date → short human-readable */
function formatDate(raw: string): string {
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;

  const now   = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());

  if (msgDay.getTime() === today.getTime()) {
    return d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }

  const diffDays = Math.floor((today.getTime() - msgDay.getTime()) / 86_400_000);
  if (diffDays < 7) {
    return d.toLocaleDateString(undefined, { weekday: "short" });
  }
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/* ── Icons ────────────────────────────────────────────────────────── */

function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
      <path d="M8 16H3v5" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" x2="16.65" y1="21" y2="16.65" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75"
      strokeLinecap="round" strokeLinejoin="round" width="12" height="12">
      <line x1="18" x2="6" y1="6" y2="18" />
      <line x1="6" x2="18" y1="6" y2="18" />
    </svg>
  );
}

/* ── Row ──────────────────────────────────────────────────────────── */

function MessageRow({ msg }: { msg: GmailMessage }) {
  const sender  = parseSender(msg.from);
  const initials = getInitials(sender.name);

  return (
    <tr className={cn(
      variants.tr,
      msg.isUnread ? cls.bg.page : "bg-gray-50/50",
    )}>
      {/* Avatar */}
      <td className="px-4 py-2.5 w-10">
        <div className={cn(
          "w-7 h-7 text-[10px]",
          variants.avatar,
          msg.isUnread ? "bg-gray-700" : "bg-gray-300",
        )}>
          {initials || "?"}
        </div>
      </td>

      {/* From */}
      <td className="px-3 py-2.5 w-44 shrink-0">
        <span className={cn(
          "block truncate",
          cls.size.xs,
          msg.isUnread ? cn(cls.text.primary, cls.weight.semibold) : cls.text.secondary,
        )}>
          {sender.name}
        </span>
      </td>

      {/* Subject + snippet */}
      <td className="px-3 py-2.5">
        <span className={cn(cls.size.xs, msg.isUnread ? cn(cls.text.primary, cls.weight.medium) : cls.text.secondary)}>
          {msg.subject}
        </span>
        {msg.snippet && (
          <span className={cn("ml-2", cls.size.xs, cls.text.muted)}>
            — {msg.snippet}
          </span>
        )}
      </td>

      {/* Date */}
      <td className={cn("px-4 py-2.5 w-20 text-right whitespace-nowrap shrink-0", cls.size.xs, cls.text.muted)}>
        {formatDate(msg.date)}
      </td>
    </tr>
  );
}

/* ── Page ─────────────────────────────────────────────────────────── */

export default function GmailPage() {
  const [messages,      setMessages]      = useState<GmailMessage[]>([]);
  const [nextPageToken, setNextPageToken] = useState<string | null>(null);
  const [loading,       setLoading]       = useState(false);
  const [loadingMore,   setLoadingMore]   = useState(false);
  const [error,         setError]         = useState<string | null>(null);
  const [fetched,       setFetched]       = useState(false);

  const [searchInput,  setSearchInput]   = useState("");
  const [activeSearch, setActiveSearch]  = useState("");
  const debounceRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentinelRef  = useRef<HTMLDivElement | null>(null);

  /* ── Guard ─────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!isAuthenticated()) window.location.href = "/";
  }, []);

  /* ── Auto-fetch on mount ────────────────────────────────────────── */
  useEffect(() => { fetchMessages(""); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Debounce ───────────────────────────────────────────────────── */
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setActiveSearch(searchInput.trim()), DEBOUNCE_MS);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [searchInput]);

  /* ── Re-fetch on search change ──────────────────────────────────── */
  useEffect(() => {
    if (!fetched) return;
    fetchMessages(activeSearch);
  }, [activeSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Data fetching ──────────────────────────────────────────────── */
  const fetchMessages = async (search: string, pageToken?: string) => {
    const isFirstPage = !pageToken;

    if (isFirstPage) {
      setLoading(true);
      setError(null);
      setMessages([]);
      setNextPageToken(null);
    } else {
      setLoadingMore(true);
    }

    try {
      const page: GmailMessagePage = await getGmailMessages({
        pageSize: PAGE_SIZE,
        ...(pageToken ? { pageToken } : {}),
        ...(search    ? { search }    : {}),
      });

      if (isFirstPage) setMessages(page.messages);
      else setMessages((prev) => [...prev, ...page.messages]);

      setNextPageToken(page.nextPageToken);
      setFetched(true);
    } catch {
      setError(isFirstPage
        ? "Failed to fetch messages. Please try again."
        : "Failed to load more messages.",
      );
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  /* ── Infinite scroll ────────────────────────────────────────────── */
  const handleLoadMore = useCallback(() => {
    if (nextPageToken && !loadingMore && !loading) {
      fetchMessages(activeSearch, nextPageToken);
    }
  }, [nextPageToken, loadingMore, loading, activeSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting) handleLoadMore(); },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleLoadMore]);

  const isSearchActive = activeSearch.length > 0;
  const showEmpty      = fetched && messages.length === 0 && !loading;

  return (
    <div className="flex flex-col h-full">

      {/* ── Toolbar ─────────────────────────────────────────────────── */}
      <div className={variants.toolbar}>

        {/* Refresh */}
        <button
          type="button"
          onClick={() => fetchMessages(activeSearch)}
          disabled={loading}
          className={cn(variants.btn, "shrink-0")}
        >
          {loading
            ? <span className={cn("w-3 h-3", variants.spinner)} />
            : <RefreshIcon />}
          Refresh
        </button>

        <span className="mx-2 h-4 w-px bg-gray-200 shrink-0" />

        {/* Search */}
        <div className="relative flex items-center">
          <span className={cn(
            "absolute left-2.5 pointer-events-none",
            isSearchActive ? cls.text.secondary : cls.text.muted,
          )}>
            <SearchIcon />
          </span>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search mail…"
            className={cn(
              "pl-8 pr-7 py-1.5 w-56 text-xs border rounded bg-white",
              "focus:outline-none focus:border-gray-400",
              "placeholder:text-gray-300 transition-colors",
              cls.border.base,
            )}
          />
          {isSearchActive && (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              className={cn(
                "absolute right-2 p-0.5 rounded",
                cls.text.muted, "hover:text-gray-600 transition-colors",
              )}
            >
              <ClearIcon />
            </button>
          )}
        </div>

        {/* Count */}
        <span className={cn("ml-3 shrink-0", cls.size.xs, cls.text.muted)}>
          {loading ? "Loading…" : fetched
            ? isSearchActive
                ? `${messages.length} result${messages.length !== 1 ? "s" : ""} for "${activeSearch}"`
                : `${messages.length} message${messages.length !== 1 ? "s" : ""}${nextPageToken ? " · more available" : ""}`
            : ""}
        </span>
      </div>

      {/* ── Error ───────────────────────────────────────────────────── */}
      {error && (
        <div className={cn("mx-5 mt-4", variants.errorBanner)}>{error}</div>
      )}

      {/* ── Empty state ─────────────────────────────────────────────── */}
      {showEmpty && (
        <div className={cn(variants.emptyState.wrap, "flex-1")}>
          <p className={variants.emptyState.title}>
            {isSearchActive ? "No messages found" : "Your inbox is empty"}
          </p>
          <p className={variants.emptyState.subtitle}>
            {isSearchActive
              ? `No messages match "${activeSearch}".`
              : "No messages in your inbox."}
          </p>
        </div>
      )}

      {/* ── Table ───────────────────────────────────────────────────── */}
      {messages.length > 0 && (
        <div className="flex-1 overflow-y-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className={cn("border-b", cls.border.base)}>
                <th className="w-10 px-4 py-2" />
                <th className={cn("px-3 py-2 w-44 text-left", variants.th)}>From</th>
                <th className={cn("px-3 py-2 text-left", variants.th)}>Subject</th>
                <th className={cn("px-4 py-2 w-20 text-right", variants.th)}>Date</th>
              </tr>
            </thead>
            <tbody>
              {messages.map((msg) => (
                <MessageRow key={msg.id} msg={msg} />
              ))}
            </tbody>
          </table>

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="flex justify-center py-5">
            {loadingMore ? (
              <span className={cn("w-4 h-4 border", variants.spinner)} />
            ) : !nextPageToken ? (
              <p className={cn(cls.size.xs, cls.text.muted)}>
                {isSearchActive
                  ? `${messages.length} result${messages.length !== 1 ? "s" : ""} — end of results`
                  : `All ${messages.length} messages loaded`}
              </p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
