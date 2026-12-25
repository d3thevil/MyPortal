import { useState, type FormEvent } from "react";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from "@mui/material";
import { api, authError } from "@/services/auth";
import { minor, type Entry, type Ledger, type Kind } from "@/services/expenses";
import s from "./Expenses.module.css";
export type Editor = "new" | "plan" | Entry;
export function ExpenseEditor({
  editor,
  ledger,
  date,
  currency,
  close,
  saved,
}: {
  editor: Editor;
  ledger: Ledger;
  date: string;
  currency: string;
  close: () => void;
  saved: (month: string) => void;
}) {
  const row = typeof editor === "object" ? editor : null,
    plan = editor === "plan";
  const [kind, setKind] = useState<Kind>(row?.kind ?? "expense"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [remove, setRemove] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget),
      field = (name: string) => String(data.get(name) ?? "").trim();
    let month = date.slice(0, 7);
    setBusy(true);
    setError("");
    try {
      if (remove && row) await api.delete(`/expenses/${row._id}`, { data: {} });
      else if (plan)
        await api.put("/expenses/plan", {
          month,
          currency,
          budget: minor(field("budget") || "0"),
          goal: minor(field("goal") || "0"),
        });
      else {
        const entry = {
          title: field("title"),
          amount: minor(field("amount")),
          date: field("date"),
          kind,
          currency,
          category: field("category"),
        };
        month = entry.date.slice(0, 7);
        if (row) await api.put(`/expenses/${row._id}`, entry);
        else await api.post("/expenses", entry);
      }
      saved(month);
    } catch (e) {
      setError(
        e instanceof Error && e.message.startsWith("Use up")
          ? e.message
          : authError(e),
      );
      setBusy(false);
    }
  }
  function amount(name: string, label: string, value?: number) {
    return (
      <label>
        {label} · {currency}
        <input
          name={name}
          inputMode="decimal"
          placeholder="0.00"
          required={!plan}
          defaultValue={value ? (value / 100).toFixed(2) : ""}
        />
      </label>
    );
  }
  return (
    <Dialog
      open
      fullWidth
      maxWidth="xs"
      onClose={busy ? undefined : close}
      aria-labelledby="expense-title"
    >
      <form onSubmit={submit}>
        <DialogTitle id="expense-title">
          {remove
            ? "Delete transaction?"
            : plan
              ? "Monthly targets"
              : row
                ? "Edit transaction"
                : "New transaction"}
        </DialogTitle>
        <DialogContent>
          <fieldset disabled={busy} className={s.form} hidden={remove}>
            {plan ? (
              <>
                <small>
                  {date.slice(0, 7)} · Leave blank to clear a target.
                </small>
                {amount("budget", "Spending limit", ledger.plan.budget)}
                {amount("goal", "Savings goal", ledger.plan.goal)}
              </>
            ) : (
              <>
                <div className={s.tabs}>
                  {(["expense", "income"] as const).map((k) => (
                    <button
                      type="button"
                      key={k}
                      aria-pressed={kind === k}
                      onClick={() => setKind(k)}
                    >
                      {k === "income" ? "Income" : "Expense"}
                    </button>
                  ))}
                </div>
                {amount("amount", "Amount", row?.amount)}
                <label>
                  Title
                  <input
                    required
                    maxLength={100}
                    name="title"
                    placeholder={
                      kind === "income" ? "Monthly salary" : "Groceries"
                    }
                    defaultValue={row?.title}
                  />
                </label>
                <label>
                  Category
                  <select
                    key={kind}
                    name="category"
                    defaultValue={kind === row?.kind ? row.category : undefined}
                  >
                    {ledger.categories[kind].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Date
                  <input
                    type="date"
                    required
                    name="date"
                    min="1900-01-01"
                    max="2099-12-31"
                    defaultValue={row?.date ?? date}
                  />
                </label>
              </>
            )}
          </fieldset>
          {remove && (
            <p>
              Remove “{row?.title}” from your records? This cannot be undone.
            </p>
          )}
          {error && <Alert severity="error">{error}</Alert>}
        </DialogContent>
        <DialogActions>
          {row && !remove && (
            <Button
              type="button"
              color="error"
              disabled={busy}
              onClick={() => setRemove(true)}
            >
              Delete
            </Button>
          )}
          <Button
            disabled={busy}
            type="button"
            onClick={remove ? () => setRemove(false) : close}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color={remove ? "error" : "primary"}
            loading={busy}
            formNoValidate={remove}
          >
            {remove ? "Confirm delete" : "Save"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
