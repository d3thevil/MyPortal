import { api } from "./auth";
import { cached, type CacheEntry } from "./readCache";
export type Kind = "income" | "expense";
export type Entry = {
  _id: string;
  title: string;
  category: string;
  date: string;
  amount: number;
  kind: Kind;
  currency: string;
};
export type Ledger = {
  entries: Entry[];
  plan: { budget: number; goal: number };
  categories: Record<Kind, string[]>;
};
type YearResponse = Omit<Ledger, "plan"> & {
  plans: (Ledger["plan"] & { month: string })[];
};
export type YearLedger = Map<string, Ledger>;
const years = new Map<string, CacheEntry<YearLedger>>();
export function clearExpenseCache() {
  years.clear();
}
export function loadYear(
  userId: string,
  year: string,
  currency: string,
  signal: AbortSignal,
) {
  return cached(
    years,
    `${userId}:${year}:${currency}`,
    signal,
    (shared) => fetchYear(year, currency, shared),
    120_000,
    4,
  );
}
async function fetchYear(year: string, currency: string, signal: AbortSignal) {
  const { entries, plans, categories } = (
    await api.get<{ data: YearResponse }>("/expenses", {
      params: { year, currency },
      signal,
    })
  ).data.data;
  const months: YearLedger = new Map();
  for (let i = 1; i <= 12; i++) {
    const month = `${year}-${String(i).padStart(2, "0")}`;
    months.set(month, {
      entries: [],
      plan: { budget: 0, goal: 0 },
      categories,
    });
  }
  for (const entry of entries)
    months.get(entry.date.slice(0, 7))?.entries.push(entry);
  for (const { month, budget, goal } of plans) {
    const ledger = months.get(month);
    if (ledger) ledger.plan = { budget, goal };
  }
  return months;
}
export function minor(value: string) {
  if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(value))
    throw new Error("Use up to nine digits and two decimal places.");
  const [whole, part = ""] = value.split(".");
  return Number(whole) * 100 + Number(part.padEnd(2, "0"));
}
export function exportEntries(rows: Entry[], name: string) {
  const quote = (s: string) =>
    `"${(/^[\s]*[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"', '""')}"`;
  const csv = [
    "Date,Title,Type,Category,Currency,Amount",
    ...rows.map((e) =>
      [
        e.date,
        e.title,
        e.kind,
        e.category,
        e.currency,
        (e.amount / 100).toFixed(2),
      ]
        .map(quote)
        .join(","),
    ),
  ].join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
