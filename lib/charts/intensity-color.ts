/**
 * Maps a value's share of the series max onto the brand ramp (stone → amber → orange), so a
 * bar chart reads as a heatmap: the biggest opportunity in the set is unmistakably the hottest
 * color, not just the tallest bar.
 */
export function intensityColor(value: number, max: number): string {
  if (max <= 0) return "#e7e2db";
  const t = Math.max(0, Math.min(1, value / max));
  const stops: [number, string][] = [
    [0, "#e7e2db"],
    [0.35, "#fed7aa"],
    [0.65, "#f59e0b"],
    [1, "#ea580c"],
  ];
  for (let i = 0; i < stops.length - 1; i++) {
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[i + 1];
    if (t >= t0 && t <= t1) {
      const localT = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
      return mixHex(c0, c1, localT);
    }
  }
  return stops[stops.length - 1][1];
}

function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
