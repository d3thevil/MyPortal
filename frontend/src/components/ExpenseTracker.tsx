"use client";
import { useEffect, useRef, useState } from "react";
import { Alert, Button, LinearProgress } from "@mui/material";
import Add from "@mui/icons-material/Add";
import Wallet from "@mui/icons-material/AccountBalanceWalletOutlined";
import Edit from "@mui/icons-material/EditOutlined";
import { authError } from "@/services/auth";
import { loadYear, exportEntries, type YearLedger } from "@/services/expenses";
import { ExpenseEditor, type Editor } from "./ExpenseEditor";
import s from "./Expenses.module.css";

const colors = [
  "#bda5ff",
  "#61e6cd",
  "#ffaf92",
  "#88baff",
  "#ff91c4",
  "#f6dc82",
  "#c6ed99",
  "#adbed2",
];
function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
const cacheLifetime = 5 * 60_000;
const cacheLimit = 4;
export function ExpenseTracker() {
  // The workspace remounts on account changes. Never persist financial data.
  const cache = useRef(
    new Map<string, { ledger: YearLedger; expires: number }>(),
  );
  const navigating = useRef(false);
  const [month, setMonth] = useState(() => today().slice(0, 7)),
    [currency, setCurrency] = useState("INR"),
    [version, reload] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    ledger?: YearLedger;
    error?: string;
  }>();
  const [editor, edit] = useState<Editor | null>(null),
    [search, setSearch] = useState(""),
    [filter, setFilter] = useState("");
  const year = month.slice(0, 4);
  const period = `${year}:${currency}`;
  const key = `${period}:${version}`;
  useEffect(() => {
    const entries = cache.current;
    const hit = entries.get(period);
    if (hit && hit.expires > Date.now()) {
      entries.delete(period);
      entries.set(period, hit);
      let active = true;
      queueMicrotask(() => {
        if (active) setResult({ key, ledger: hit.ledger });
      });
      return () => {
        active = false;
      };
    }
    const c = new AbortController();
    const timer = window.setTimeout(
      async () => {
        try {
          const ledger = await loadYear(year, currency, c.signal);
          if (c.signal.aborted) return;
          entries.delete(period);
          if (entries.size >= cacheLimit) {
            const oldest = entries.keys().next().value;
            if (oldest) entries.delete(oldest);
          }
          entries.set(period, { ledger, expires: Date.now() + cacheLifetime });
          setResult({ key, ledger });
        } catch (e) {
          if (!c.signal.aborted) setResult({ key, error: authError(e) });
        }
      },
      navigating.current ? 250 : 0,
    );
    return () => {
      window.clearTimeout(timer);
      c.abort();
    };
  }, [key, currency, year, period]);
  function refresh() {
    navigating.current = false;
    cache.current.delete(period);
    reload((v) => v + 1);
  }
  const current = result?.key === key ? result : undefined,
    ledger = current?.ledger?.get(month);
  const format = new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
  });
  const money = (n: number) => format.format(n / 100);
  const entries = ledger?.entries ?? [],
    totals = { income: 0, expense: 0 },
    groups = new Map<string, number>();
  for (const row of entries) {
    totals[row.kind] += row.amount;
    if (row.kind === "expense")
      groups.set(row.category, (groups.get(row.category) ?? 0) + row.amount);
  }
  const net = totals.income - totals.expense;
  const parts = Array.from(groups).sort((a, b) => b[1] - a[1]);
  const stops = parts.map(([, n], i) => {
    const prior = parts
      .slice(0, i)
      .reduce((sum, [, amount]) => sum + amount, 0);
    return `${colors[i]} ${(prior * 100) / totals.expense}% ${((prior + n) * 100) / totals.expense}%`;
  });
  const filtered = entries.filter(
    (e) =>
      (!filter || filter === e.kind || filter === e.category) &&
      `${e.title} ${e.category}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  function reset() {
    setSearch("");
    setFilter("");
  }
  function shift(n: number) {
    navigating.current = true;
    const date = new Date(month + "-01T00:00Z");
    date.setUTCMonth(date.getUTCMonth() + n);
    setMonth(date.toISOString().slice(0, 7));
    reset();
  }
  const label = new Date(month + "-01T00:00Z").toLocaleDateString("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <div className={s.page}>
      <header className={s.banner}>
        <h1>Expense Tracker</h1>
        <div className={s.emblem} aria-hidden="true">
          <Wallet />
        </div>
        <div className={s.tools}>
          <div className={s.period}>
            <button
              aria-label="Previous month"
              disabled={month === "1900-01"}
              onClick={() => shift(-1)}
            >
              ‹
            </button>
            <strong>{label}</strong>
            <button
              aria-label="Next month"
              disabled={month === "2099-12"}
              onClick={() => shift(1)}
            >
              ›
            </button>
          </div>
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => {
              navigating.current = true;
              setCurrency(e.target.value);
              reset();
            }}
          >
            {["INR", "USD", "EUR", "GBP"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </header>
      {current?.error ? (
        <Alert
          severity="error"
          action={<Button onClick={refresh}>Retry</Button>}
        >
          {current.error}
        </Alert>
      ) : !ledger ? (
        <LinearProgress aria-label="Loading transactions" />
      ) : (
        <>
          <div className={s.grid}>
            <section
              className={s.wallet}
              onPointerMove={(e) => {
                if (e.pointerType !== "mouse") return;
                const el = e.currentTarget,
                  r = el.getBoundingClientRect();
                el.style.setProperty(
                  "--x",
                  `${(0.5 - (e.clientY - r.top) / r.height) * 6}deg`,
                );
                el.style.setProperty(
                  "--y",
                  `${((e.clientX - r.left) / r.width - 0.5) * 7}deg`,
                );
              }}
              onPointerLeave={(e) => {
                e.currentTarget.style.removeProperty("--x");
                e.currentTarget.style.removeProperty("--y");
              }}
            >
              <div className={s.row}>
                <span className={s.tag}>
                  <Wallet /> Monthly net
                </span>
                <span className={s.coin} aria-hidden="true">
                  {
                    (
                      { INR: "₹", USD: "$", GBP: "£", EUR: "€" } as Record<
                        string,
                        string
                      >
                    )[currency]
                  }
                </span>
              </div>
              <strong className={s.balance} key={net}>
                {money(net)}
              </strong>
              <div className={s.stats}>
                <div>
                  ↙ Income
                  <strong className={s.income}>{money(totals.income)}</strong>
                </div>
                <div>
                  ↗ Expenses
                  <strong className={s.expense}>{money(totals.expense)}</strong>
                </div>
              </div>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => edit("new")}
              >
                Add transaction
              </Button>
            </section>
            <section className={s.panel}>
              <div className={s.row}>
                <h2>Monthly targets</h2>
                <Button onClick={() => edit("plan")}>
                  {ledger.plan.budget || ledger.plan.goal
                    ? "Edit"
                    : "Set targets"}
                </Button>
              </div>
              {(
                [
                  ["Spending limit", ledger.plan.budget, totals.expense],
                  ["Savings goal", ledger.plan.goal, Math.max(0, net)],
                ] as const
              ).map(([name, target, value], i) => (
                <div className={s.target} key={name}>
                  <div className={s.row}>
                    <b>{name}</b>
                    <span>{target ? money(target) : "Not set"}</span>
                  </div>
                  <div className={s.track}>
                    <i
                      style={{
                        width: `${target ? Math.min(100, (100 * value) / target) : 0}%`,
                        background: i
                          ? "#67e5c6"
                          : target && value > target
                            ? "#ff9a99"
                            : "#c4abff",
                      }}
                    />
                  </div>
                  <small>
                    {!target
                      ? i
                        ? "Track how much you save."
                        : "Choose a budget for this month."
                      : i
                        ? value >= target
                          ? "Goal reached"
                          : `${money(target - value)} to go`
                        : `${money(Math.abs(target - value))} ${value > target ? "over budget" : "left"}`}
                  </small>
                </div>
              ))}
            </section>
            <section className={s.panel}>
              <h2>Spending by category</h2>
              <div className={s.breakdown}>
                <div
                  className={s.ring}
                  aria-hidden="true"
                  style={{
                    background: stops.length
                      ? `conic-gradient(${stops.join(",")})`
                      : "#343b55",
                  }}
                >
                  <b>
                    {parts.length}
                    <small>
                      {parts.length === 1 ? "category" : "categories"}
                    </small>
                  </b>
                </div>
                {parts.length ? (
                  <div className={s.legend}>
                    {parts.map(([name, value], i) => (
                      <button
                        key={name}
                        aria-pressed={filter === name}
                        onClick={() => {
                          setSearch("");
                          setFilter(filter === name ? "" : name);
                        }}
                      >
                        <i style={{ background: colors[i] }} />
                        {name}
                        <strong>{money(value)}</strong>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>Record an expense to see where your money goes.</p>
                )}
              </div>
            </section>
          </div>
          <section className={s.panel}>
            <div className={s.row}>
              <h2>Transactions · {filtered.length}</h2>
              <div className={s.tools}>
                <Button
                  disabled={!filtered.length}
                  onClick={() =>
                    exportEntries(filtered, `transactions-${month}-${currency}`)
                  }
                >
                  CSV
                </Button>
                <Button
                  disabled={!filtered.length}
                  onClick={() => window.print()}
                >
                  Print / PDF
                </Button>
              </div>
            </div>
            <div className={s.search}>
              <input
                type="search"
                aria-label="Search transactions"
                placeholder="Search transactions…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select
                aria-label="Filter transactions"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="">All types</option>
                <option value="expense">Expenses</option>
                <option value="income">Income</option>
                {Array.from(
                  new Set([
                    ...ledger.categories.expense,
                    ...ledger.categories.income,
                  ]),
                ).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            {filtered.map((e) => (
              <button key={e._id} className={s.entry} onClick={() => edit(e)}>
                <span className={e.kind === "income" ? s.income : s.expense}>
                  {e.kind === "income" ? "↙" : "↗"}
                </span>
                <span>
                  <b>{e.title}</b>
                  <small>
                    {e.category} · {e.date}
                  </small>
                </span>
                <strong className={s[e.kind]}>
                  {e.kind === "income" ? "+" : "−"}
                  {money(e.amount)}
                </strong>
                <Edit fontSize="small" />
              </button>
            ))}
            {!filtered.length && (
              <div className={s.empty}>
                {entries.length ? (
                  <>
                    No matching transactions.{" "}
                    <Button onClick={reset}>Clear filters</Button>
                  </>
                ) : (
                  `No transactions for ${label} in ${currency}.`
                )}
              </div>
            )}
          </section>
          {editor && (
            <ExpenseEditor
              editor={editor}
              ledger={ledger}
              currency={currency}
              date={month === today().slice(0, 7) ? today() : month + "-01"}
              close={() => edit(null)}
              saved={(next) => {
                edit(null);
                setMonth(next);
                reset();
                cache.current.delete(`${next.slice(0, 4)}:${currency}`);
                refresh();
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
