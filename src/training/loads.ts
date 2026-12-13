import type { Entry } from "./progress";

// Glosario de aproximaciones de Min-Max, páginas 16–18.
const warmups: readonly (readonly [number, string][])[] = [
  [],
  [[60, "6–10"]],
  [[50, "6–10"], [70, "4–6"]],
  [[45, "6–10"], [65, "4–6"], [85, "3–4"]],
  [[45, "6–10"], [60, "4–6"], [75, "3–5"], [85, "2–4"]],
];

export function warmupCount(range: string) {
  return Math.max(...range.split(/[-–]/).map(Number));
}

export function seriesLabel(count: number) {
  return count === 1 ? "1 serie" : `${count} series`;
}

function percentage(text: string, percent: number) {
  if (!/^\d+([.,]\d+)?$/.test(text)) return null;
  const kg = Number(text.replace(",", "."));
  return kg > 0 ? Math.round(kg * percent) / 100 : null;
}

export function warmupRows(count: number, weight: string) {
  return warmups[count].map(([percent, reps]) => ({
    percent, reps, kg: percentage(weight, percent),
  }));
}

export function drops(weight: string) {
  return [percentage(weight, 75), percentage(weight, 56.25)];
}

export function weightText(kg?: number | null) {
  return String(kg ?? "").replace(".", ",");
}

export function workingWeight(current: (Entry | undefined)[], last: (Entry | undefined)[]) {
  return weightText(current.find(Boolean)?.kg ?? last.find(Boolean)?.kg);
}
