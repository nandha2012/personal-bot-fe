/**
 * tokens.ts
 *
 * Raw design values as plain numbers / hex strings.
 * Use these when you need the actual value (inline styles, charting libs, etc.).
 * For Tailwind class usage, import from `classes.ts` instead.
 */

export const tokens = {
  // ── Colour palette ──────────────────────────────────────────────────
  colors: {
    /** Brand / logo background */
    brand: "#000000",

    white: "#ffffff",

    gray: {
      50:  "#f9fafb",  // muted background
      100: "#f3f4f6",  // active / selected state
      200: "#e5e7eb",  // base borders
      300: "#d1d5db",  // faint text, placeholder
      400: "#9ca3af",  // muted text, inactive icons
      500: "#6b7280",  // label text (table headers)
      600: "#4b5563",  // secondary body text
      700: "#374151",  // icon hover
      800: "#1f2937",  // avatar background
      900: "#111827",  // primary text
    },

    red: {
      50:  "#fef2f2",  // danger background
      200: "#fecaca",  // danger border
      600: "#dc2626",  // danger text
    },
  },

  // ── Spacing scale (px) ──────────────────────────────────────────────
  spacing: {
    1:   4,
    1.5: 6,
    2:   8,
    2.5: 10,
    3:   12,
    4:   16,
    5:   20,
  },

  // ── Font sizes (px) ─────────────────────────────────────────────────
  fontSize: {
    "2xs": 10,  // uppercase section labels
    xs:    12,  // body text, table cells, buttons
    sm:    14,  // nav labels, sub-headings
    base:  16,  // page-level titles
  },

  // ── Layout dimensions (px) ──────────────────────────────────────────
  layout: {
    sidebarWidth:  208,  // w-52
    headerHeight:   48,  // h-12  — top app bar
    toolbarHeight:  44,  // h-11  — secondary action bar
  },

  // ── Border radius (px) ──────────────────────────────────────────────
  radius: {
    sm:   4,     // buttons, inputs, nav items
    md:   8,     // cards, login container
    full: 9999,  // avatars, pills
  },
} as const;
