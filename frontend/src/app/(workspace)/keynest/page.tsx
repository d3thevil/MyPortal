"use client";
import { useState, useEffect } from "react";
import { isAxiosError } from "axios";
import { api, authError } from "@/services/auth";
import Lock from "@mui/icons-material/LockRounded";
import s from "./vault.module.css";

const blank = {
  id: "",
  title: "",
  username: "",
  password: "",
  url: "",
  description: "",
};
type Login = typeof blank;
type Access = { entries: Login[]; token: string };
const headers = (token: string) => ({ "X-Keynest": token });

export default function KeyNest() {
  const [ready, setReady] = useState<boolean>(),
    [vault, setVault] = useState<Access>(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const c = new AbortController();
    api
      .get("/keynest", { signal: c.signal })
      .then((r) => setReady(r.data.configured))
      .catch((e) => {
        if (!c.signal.aborted) setError(authError(e));
      });
    return () => c.abort();
  }, []);
  const token = vault?.token;
  useEffect(() => {
    if (!token) return;
    const lock = () => setVault(undefined);
    const timer = setTimeout(lock, 300000);
    window.addEventListener("pagehide", lock);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", lock);
      void api
        .post("/keynest/lock", {}, { headers: headers(token) })
        .catch(() => {});
    };
  }, [token]);
  return (
    <div className={s.page}>
      <header className={s.hero}>
        <div>
          <small>MYPORTAL / PRIVATE WORKSPACE</small>
          <h1>KeyNest</h1>
          <p>
            {vault
              ? "Unlocked · Locks automatically after 5 minutes"
              : "Your private password vault"}
          </p>
        </div>
        <div className={s.orb} aria-hidden>
          <Lock sx={{ fontSize: "inherit" }} />
        </div>
      </header>
      {error && <p role="alert">{error}</p>}
      {vault ? (
        <Library initial={vault} lock={() => setVault(undefined)} />
      ) : ready === undefined ? (
        <p>
          {error ? (
            <button onClick={() => location.reload()}>Retry</button>
          ) : (
            "Checking vault…"
          )}
        </p>
      ) : (
        <form
          className={s.panel}
          autoComplete="off"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.currentTarget));
            e.currentTarget.reset();
            setBusy(true);
            setError("");
            try {
              const r = await api.post<Access>(
                ready ? "/keynest/unlock" : "/keynest/setup",
                data,
              );
              setReady(true);
              setVault(r.data);
            } catch (e) {
              setError(authError(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2>{ready ? "Unlock KeyNest" : "Create your vault"}</h2>
          <p>
            {ready
              ? "Enter your four-digit PIN to view saved logins."
              : "Choose a four-digit PIN. Keep it safe — there’s no PIN recovery."}
          </p>
          {(ready ? ["pin"] : ["pin", "confirm"]).map((name) => (
            <label key={name}>
              {name === "pin" ? "4-digit PIN" : "Confirm PIN"}
              <input
                className={s.pin}
                required
                name={name}
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                pattern="[0-9]{4}"
                placeholder="• • • •"
              />
            </label>
          ))}
          <button disabled={busy} className={s.primary}>
            {busy
              ? "Checking…"
              : ready
                ? "Unlock vault"
                : "Set PIN & open vault"}
          </button>
        </form>
      )}
    </div>
  );
}

function Library({ initial, lock }: { initial: Access; lock: () => void }) {
  const [rows, setRows] = useState(initial.entries),
    [query, search] = useState(""),
    [draft, edit] = useState<Login>(),
    [visible, show] = useState(""),
    [notice, message] = useState(""),
    [busy, setBusy] = useState(false);
  const filtered = rows.filter((r) =>
    [r.title, r.username, r.url, r.description].some((t) =>
      t.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  function select(row?: Login) {
    edit(row);
    show("");
    message("");
  }
  async function save(row: Login, remove = false) {
    if (remove && !window.confirm("Permanently delete this login?")) return;
    setBusy(true);
    message("");
    try {
      const config = { headers: headers(initial.token) },
        path = "/keynest/entries";
      if (remove)
        await api.delete(`${path}/${row.id}`, { ...config, data: {} });
      else if (row.id) await api.put(`${path}/${row.id}`, row, config);
      else {
        const r = await api.post(path, row, config);
        row = { ...row, id: r.data.id };
      }
      const rest = rows.filter((v) => v.id !== row.id);
      setRows(remove ? rest : [row, ...rest]);
      select();
      search("");
      message(remove ? "Login deleted." : "Login saved.");
    } catch (e) {
      if (isAxiosError(e) && [401, 403].includes(e.response?.status ?? 0))
        lock();
      else message(authError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className={s.library}>
      <div className={s.row}>
        <h2>Saved logins · {rows.length}</h2>
        <button onClick={lock}>Lock now</button>
        {!draft && (
          <button className={s.primary} onClick={() => select(blank)}>
            + Add login
          </button>
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
      {draft ? (
        <form
          className={s.panel}
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            void save(draft);
          }}
        >
          <h2>{draft.id ? "Edit login" : "New login"}</h2>
          {(
            ["title", "username", "password", "url", "description"] as const
          ).map((field, i) => (
            <label key={field}>
              {
                [
                  "Name",
                  "Username, email or ID",
                  "Password",
                  "Website URL (optional)",
                  "Description (optional)",
                ][i]
              }
              {field === "description" ? (
                <textarea
                  maxLength={3000}
                  value={draft.description}
                  onChange={(e) =>
                    edit({ ...draft, description: e.target.value })
                  }
                />
              ) : (
                <input
                  required={i < 3}
                  type={
                    field === "password" && !visible
                      ? "password"
                      : field === "url"
                        ? "url"
                        : "text"
                  }
                  autoComplete={i === 2 ? "new-password" : "off"}
                  maxLength={[100, 320, 1024, 2048][i]}
                  value={draft[field]}
                  onChange={(e) => edit({ ...draft, [field]: e.target.value })}
                />
              )}
              {i === 2 && (
                <button
                  type="button"
                  onClick={() => show(visible ? "" : "draft")}
                >
                  {visible ? "Hide" : "Show"} password
                </button>
              )}
            </label>
          ))}
          <div className={s.row}>
            <button disabled={busy} className={s.primary}>
              Save login
            </button>
            <button type="button" disabled={busy} onClick={() => select()}>
              Cancel
            </button>
            {draft.id && (
              <button
                type="button"
                disabled={busy}
                onClick={() => save(draft, true)}
              >
                Delete
              </button>
            )}
          </div>
        </form>
      ) : (
        <>
          <input
            type="search"
            aria-label="Search logins"
            placeholder="Search by name, login ID or website"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {!filtered.length && (
            <p>
              {rows.length
                ? "No matching logins."
                : "Add your first login to get started."}
            </p>
          )}
          <div className={s.grid}>
            {filtered.map((row) => (
              <article key={row.id} className={s.panel}>
                <div className={s.row}>
                  <h2>{row.title}</h2>
                  <button onClick={() => select(row)}>Edit</button>
                </div>
                <strong>{row.username}</strong>
                {row.url && <p>{row.url}</p>}
                {row.description && <p>{row.description}</p>}
                <code>
                  {visible === row.id ? row.password : "••••••••••••"}
                </code>
                <div className={s.row}>
                  <button
                    onClick={() => show(visible === row.id ? "" : row.id)}
                  >
                    {visible === row.id ? "Hide" : "Reveal"}
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(row.password);
                        message("Password copied to clipboard.");
                      } catch {
                        message("Clipboard unavailable.");
                      }
                    }}
                  >
                    Copy password
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
