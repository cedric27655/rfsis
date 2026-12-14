export const C = {
  pitch: "var(--chart-1)",
  gold: "var(--chart-2)",
  sky: "var(--chart-3)",
  ai: "var(--chart-4)",
  orange: "var(--chart-5)",
  red: "var(--destructive)",
  muted: "var(--muted-foreground)",
  grid: "var(--border)",
};

export const SERIES = [C.pitch, C.gold, C.sky, C.ai, C.orange, C.red];

export const tooltipStyle = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: 6,
    fontSize: 12,
    boxShadow: "var(--shadow-elevated)",
    color: "var(--popover-foreground)",
  },
  labelStyle: { color: "var(--foreground)", fontWeight: 600 },
};

export const axis = { stroke: "var(--muted-foreground)", fontSize: 11, tickLine: false, axisLine: false };
