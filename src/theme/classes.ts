/**
 * classes.ts
 *
 * Semantic Tailwind class tokens — single values only (no compositions).
 * Every hardcoded Tailwind string in the app maps to one of these.
 *
 * Usage: import { cls } from "@/theme"
 *        <div className={cls.bg.page} />
 */

export const cls = {
  // ── Backgrounds ───────────────────────────────────────────────────
  bg: {
    /** Main page / panel background */
    page:    "bg-white",
    /** Subtle section background */
    muted:   "bg-gray-50",
    /** Row / item hover state */
    hover:   "bg-gray-50",
    /** Selected / active state */
    active:  "bg-gray-100",
    /** Error / danger background */
    danger:  "bg-red-50",
    /** Brand logo background */
    brand:   "bg-black",
    /** User avatar background */
    avatar:  "bg-gray-800",
    /** Loading skeleton background */
    skeleton:"bg-gray-100",
  },

  // ── Borders ───────────────────────────────────────────────────────
  border: {
    /** Default border (sidebars, cards, buttons) */
    base:   "border-gray-200",
    /** Subtle dividers (table rows, card sections) */
    subtle: "border-gray-100",
    /** Error / danger border */
    danger: "border-red-200",
    /** Input focused border */
    focus:  "focus:border-gray-400",
  },

  // ── Text colours ──────────────────────────────────────────────────
  text: {
    /** Main readable content */
    primary:   "text-gray-900",
    /** Supporting / secondary content */
    secondary: "text-gray-600",
    /** Table headers, section labels */
    label:     "text-gray-500",
    /** Soft metadata, icons */
    muted:     "text-gray-400",
    /** Placeholders */
    faint:     "text-gray-300",
    /** Error messages */
    danger:    "text-red-600",
    /** Text on dark backgrounds */
    inverse:   "text-white",
  },

  // ── Font sizes ────────────────────────────────────────────────────
  size: {
    /** 10px — uppercase tracking section labels */
    "2xs": "text-[10px]",
    /** 12px — body, table cells, button labels */
    xs:    "text-xs",
    /** 14px — nav items, sub-headings */
    sm:    "text-sm",
    /** 16px — page-level titles */
    base:  "text-base",
  },

  // ── Font weights ─────────────────────────────────────────────────
  weight: {
    normal:   "font-normal",
    medium:   "font-medium",
    semibold: "font-semibold",
  },

  // ── Heights ───────────────────────────────────────────────────────
  h: {
    /** 48px — top app bar */
    header:  "h-12",
    /** 44px — secondary action toolbar */
    toolbar: "h-11",
  },

  // ── Widths ────────────────────────────────────────────────────────
  w: {
    /** 208px — left navigation sidebar */
    sidebar: "w-52",
  },

  // ── Horizontal padding ────────────────────────────────────────────
  px: {
    /** Main content horizontal padding */
    page:    "px-5",
    /** Table cells and card body padding */
    cell:    "px-4",
    /** Sidebar navigation items */
    sidebar: "px-2",
  },

  // ── Border radius ─────────────────────────────────────────────────
  radius: {
    /** 4px — buttons, inputs, nav items */
    sm:   "rounded",
    /** 8px — cards, login container */
    md:   "rounded-lg",
    /** Full circle — avatars */
    full: "rounded-full",
  },

  // ── Utility ───────────────────────────────────────────────────────
  transition: "transition-colors",
} as const;
