"use client";
import { useState, useEffect, useRef } from "react";
import { startChannel, seal, open } from "./channel";
import { isAxiosError } from "axios";
import { api, authError } from "@/services/auth";
import Lock from "@mui/icons-material/LockRounded";
import Image from "next/image";
import Copy from "@mui/icons-material/ContentCopyRounded";
import Eye from "@mui/icons-material/VisibilityOutlined";
import Hide from "@mui/icons-material/VisibilityOffOutlined";
import Pencil from "@mui/icons-material/EditOutlined";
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
type Summary = Omit<Login, "password">;
type Access = { entries: Summary[]; publicKey: string; key: CryptoKey };
const headers = (publicKey: string) => ({ "X-Keynest": publicKey });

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
  const publicKey = vault?.publicKey;
  useEffect(() => {
    if (!publicKey) return;
    const lock = () => setVault(undefined);
    const timer = setTimeout(lock, 300000);
    window.addEventListener("pagehide", lock);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pagehide", lock);
      void api
        .post("/keynest/lock", {}, { headers: headers(publicKey) })
        .catch(() => {});
    };
  }, [publicKey]);
  return (
    <div className={s.page}>
      <header className={s.hero}>
        <div>
          <small>
            <span>MYPORTAL / </span>PRIVATE WORKSPACE
          </small>
          <h1>KeyNest</h1>
          <p>
            {vault ? (
              <>
                Unlocked · <span>Locks automatically after 5 minutes</span>
                <b className={s.mobile}>5 min auto-lock</b>
              </>
            ) : (
              "Your private password vault"
            )}
          </p>
        </div>
        {vault && (
          <button
            className={`${s.mobile} ${s.quickLock}`}
            onClick={() => setVault(undefined)}
          >
            <Lock fontSize="small" />
            Lock now
          </button>
        )}
        <div className={s.orb} aria-hidden>
          <Image src="/keynest.svg" alt="" width={144} height={144} />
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
              const channel = await startChannel();
              const r = await api.post<{ serverKey: string; listing: string }>(
                ready ? "/keynest/unlock" : "/keynest/setup",
                { ...data, publicKey: channel.publicKey },
              );
              setReady(true);
              const key = await channel.finish(r.data.serverKey);
              const entries = await open<Summary[]>(
                key,
                "listing",
                r.data.listing,
              );
              setVault({ entries, key, publicKey: channel.publicKey });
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
    [visible, show] = useState(false),
    [revealed, reveal] = useState<{ id: string; value: string }>(),
    [notice, message] = useState(""),
    [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  useEffect(() => {
    if (!revealed) return;
    const hide = () => reveal(undefined);
    const timer = setTimeout(hide, 15000);
    document.addEventListener("visibilitychange", hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [revealed]);
  async function access(id: string, copy = false) {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    message("");
    reveal(undefined);
    if (!copy && revealed?.id === id) return;
    try {
      const { data } = await api.post<{ box: string }>(
        `/keynest/entries/${id}`,
        {},
        { headers: headers(initial.publicKey), signal },
      );
      const value = await open<string>(initial.key, "read:" + id, data.box);
      if (signal.aborted || document.hidden) return;
      if (copy) {
        await navigator.clipboard.writeText(value);
        message("Password copied to clipboard.");
      } else reveal({ id, value });
    } catch (e) {
      if (signal.aborted) return;
      if (isAxiosError(e) && [401, 403].includes(e.response?.status ?? 0))
        lock();
      else
        message(
          isAxiosError(e)
            ? authError(e)
            : "Could not access password or clipboard.",
        );
    }
  }
  const filtered = rows.filter((r) =>
    [r.title, r.username, r.url, r.description].some((t) =>
      t.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  function select(row?: Login) {
    edit(row);
    pending.current?.abort();
    reveal(undefined);
    show(false);
    message("");
  }
  async function save(row: Login, remove = false) {
    if (remove && !window.confirm("Permanently delete this login?")) return;
    setBusy(true);
    message("");
    try {
      const config = { headers: headers(initial.publicKey) },
        path = "/keynest/entries";
      if (remove)
        await api.delete(`${path}/${row.id}`, { ...config, data: {} });
      else if (row.id)
        await api.put(
          `${path}/${row.id}`,
          { box: await seal(initial.key, "update:" + row.id, row) },
          config,
        );
      else {
        const r = await api.post(
          path,
          { box: await seal(initial.key, "create", row) },
          config,
        );
        row = { ...row, id: r.data.id };
      }
      const rest = rows.filter((v) => v.id !== row.id);
      const { id, title, username, url, description } = row;
      setRows(
        remove ? rest : [{ id, title, username, url, description }, ...rest],
      );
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
      <div className={`${s.row} ${s.toolbar}`}>
        <h2>
          Saved logins <span>· {rows.length}</span>
        </h2>
        <button className={s.desktopLock} onClick={lock}>
          Lock now
        </button>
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
                  draft.id
                    ? "New password (leave blank to keep current)"
                    : "Password",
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
                  required={i < 2 || (i === 2 && !draft.id)}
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
                <button type="button" onClick={() => show(!visible)}>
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
            placeholder="Search saved logins"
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
                  <button
                    aria-label={`Edit ${row.title}`}
                    onClick={() => select({ ...row, password: "" })}
                  >
                    <Pencil className={s.mobile} fontSize="small" />
                    <span>Edit</span>
                  </button>
                </div>
                <strong>{row.username}</strong>
                {row.url && <p>{row.url}</p>}
                {row.description && <p>{row.description}</p>}
                <div className={s.secret}>
                  <code>
                    {revealed?.id === row.id ? revealed.value : "••••••••••••"}
                  </code>
                  <div className={s.row}>
                    <button
                      aria-label={`${revealed?.id === row.id ? "Hide" : "Reveal"} password for ${row.title}`}
                      onClick={() => void access(row.id)}
                    >
                      {revealed?.id === row.id ? (
                        <Hide className={s.mobile} fontSize="small" />
                      ) : (
                        <Eye className={s.mobile} fontSize="small" />
                      )}
                      <span>{revealed?.id === row.id ? "Hide" : "Reveal"}</span>
                    </button>
                    <button
                      aria-label={`Copy password for ${row.title}`}
                      onClick={() => void access(row.id, true)}
                    >
                      <Copy className={s.mobile} fontSize="small" />
                      <span>Copy password</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
