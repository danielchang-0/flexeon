// Lightweight in-memory store for pain ratings across screens
// Persists for the lifetime of the app session (no network/deps).

export type PainDataPoint = { date: string; rating: number };

// Seed with a few hard-coded points before the 29th for demo graph
let data: PainDataPoint[] = [
  { date: '2025-10-24', rating: 2 },
  { date: '2025-10-25', rating: 3 },
  { date: '2025-10-26', rating: 1 },
  { date: '2025-10-27', rating: 4 },
  { date: '2025-10-28', rating: 3 },
];
// Ensure sorted ascending by date
data.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

const todayKey = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

export function getAll(): PainDataPoint[] {
  return data.slice();
}

export function getToday(): number | null {
  const k = todayKey();
  const found = data.find((d) => d.date === k);
  return found ? found.rating : null;
}

export function upsertToday(rating: number) {
  const k = todayKey();
  const idx = data.findIndex((d) => d.date === k);
  if (idx >= 0) data[idx] = { date: k, rating };
  else data.push({ date: k, rating });
  // Keep sorted by date asc
  data.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}
