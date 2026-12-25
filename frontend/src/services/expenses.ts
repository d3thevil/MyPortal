import { api } from "./auth";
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
export async function loadLedger(
  month: string,
  currency: string,
  signal: AbortSignal,
) {
  return (
    await api.get<{ data: Ledger }>("/expenses", {
      params: { month, currency },
      signal,
    })
  ).data.data;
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
