export const FONT =
  '"Inter", "Inter Display", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';

export const C = {
  bg: "#F3F4F6",
  card: "#FFFFFF",
  ink: "#111827",
  muted: "#6B7280",
  faint: "#9CA3AF",
  line: "#E5E7EB",
  green: "#10B981",
  blue: "#3B82F6",
  orange: "#F59E0B",
  purple: "#8B5CF6",
  teal: "#14B8A6",
  red: "#EF4444",
  deepRed: "#B91C1C",
};

/** hex (#RRGGBB) -> rgba() with an alpha value */
export const alpha = (hex: string, a: number): string => {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
};

export const FPS = 30;
export const INTRO_FRAMES = 90;
export const BEAT_FRAMES = 72;
export const OUTRO_FRAMES = 90;
export const TOTAL_FRAMES = INTRO_FRAMES + BEAT_FRAMES * 10 + OUTRO_FRAMES;
