/**
 * variants.ts
 *
 * Composed multi-class patterns for recurring UI components.
 * Every string is a complete Tailwind class list — safe for JIT purging.
 *
 * Usage: import { variants } from "@/theme"
 *        <div className={variants.toolbar} />
 *        <button className={variants.btn} />
 */

export const variants = {
  // ── Layout ────────────────────────────────────────────────────────
  /** Secondary action bar beneath the main header */
  toolbar: "flex items-center px-5 h-11 border-b border-gray-200 shrink-0",

  // ── Controls ──────────────────────────────────────────────────────
  /** Small bordered action button (load files, refresh, ask, etc.) */
  btn: "flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50 transition-colors",

  /** Single-line text input */
  input: "flex-1 px-3 py-2 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-300 disabled:opacity-50 transition-colors",

  // ── Sidebar ───────────────────────────────────────────────────────
  navItem: {
    /** Base classes shared by active and inactive nav items */
    base:     "w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors text-left",
    /** Applied when the item matches the current route */
    active:   "bg-gray-100 text-gray-900 font-medium",
    /** Applied for all other nav items */
    inactive: "text-gray-600 hover:bg-gray-50 hover:text-gray-900 font-normal",
  },

  /** "NAVIGATION", "TABLES" — uppercase tracking label */
  sectionLabel: "text-[10px] font-medium uppercase tracking-widest text-gray-400",

  // ── Feedback ─────────────────────────────────────────────────────
  /** Inline error notice */
  errorBanner: "px-4 py-2.5 rounded border border-red-200 bg-red-50 text-xs text-red-600",

  // ── Empty / loading states ────────────────────────────────────────
  emptyState: {
    wrap:     "flex flex-col items-center justify-center text-center",
    title:    "text-sm text-gray-500 font-medium",
    subtitle: "text-xs text-gray-400 mt-1",
  },

  spinner: "border border-t-transparent rounded-full animate-spin",

  // ── Table ─────────────────────────────────────────────────────────
  /** Table header cell text */
  th:      "text-xs font-medium text-gray-500",
  /** Table body row */
  tr:      "border-b border-gray-100 hover:bg-gray-50 transition-colors",
  /** Standard table cell */
  td:      "px-4 py-2 text-xs text-gray-900",
  /** Muted metadata cell (type, date, etc.) */
  tdMuted: "px-4 py-2 text-xs text-gray-400",

  // ── Card / answer block ────────────────────────────────────────────
  card:       "border border-gray-200 rounded overflow-hidden",
  cardHeader: "px-4 py-2.5 border-b border-gray-100 bg-gray-50",
  cardBody:   "px-4 py-4",
  cardFooter: "px-4 py-3 border-t border-gray-100 bg-gray-50",

  // ── Avatar ────────────────────────────────────────────────────────
  avatar: "rounded-full bg-gray-800 flex items-center justify-center text-white font-semibold shrink-0 select-none",
} as const;
