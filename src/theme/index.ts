/**
 * src/theme/index.ts — single entry point for all design tokens.
 *
 * Import map:
 *   tokens   → raw values (hex colours, px numbers) — use for inline styles / charting
 *   cls      → individual Tailwind class strings organised by role
 *   variants → composed multi-class patterns for recurring components
 *
 * Example:
 *   import { cls, variants, tokens } from "@/theme"
 */

export { tokens } from "./tokens";
export { cls }    from "./classes";
export { variants } from "./variants";
