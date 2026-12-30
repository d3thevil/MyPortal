"use client";
import { PortalLink } from "@/components/PortalLink";
import { useState } from "react";
import {
  convert,
  check,
  evaluate,
  finite,
  lengthTool,
  mini,
  type Tool,
  type Output,
} from "./core";
import s from "./hub.module.css";
export function Art({ small = false }) {
  return (
    <div
      aria-hidden
      className={s.art}
      style={{ scale: small ? ".72" : "1" }}
      onPointerMove={(e) => {
        const el = e.currentTarget,
          b = el.getBoundingClientRect();
        el.style.setProperty(
          "--y",
          `${(30 * (e.clientX - b.left)) / b.width - 15}deg`,
        );
      }}
    >
      <div>
        <b>3.14159</b>
        {Array.from("789÷456×123−0.=+").map((k) => (
          <i key={k}>{k}</i>
        ))}
      </div>
    </div>
  );
}
export function Copy({
  text,
  share = false,
}: {
  text: string;
  share?: boolean;
}) {
  const [status, set] = useState("");
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(
            share ? location.origin + location.pathname : text,
          );
          set("Copied");
        } catch {
          set("Copy unavailable");
        }
        setTimeout(() => set(""), 1800);
      }}
    >
      {status || (share ? "Copy link" : "Copy result")}
    </button>
  );
}
function Result({
  label,
  value,
  copy,
  error,
}: {
  label: string;
  value: string;
  copy?: string;
  error: string;
}) {
  return (
    <div className={s.result} data-error={!!error}>
      <div>
        <small>{error ? "Check input" : label}</small>
        <output aria-live="polite">{error || value}</output>
      </div>
      {!error && <Copy text={copy ?? value} />}
    </div>
  );
}
const groups = [
  ["Powers", "sqrt( ^ ^2 ^3 ln( log( e ! root( base( , inv("],
  ["Trig", "sin( cos( tan( π asin( acos( atan( abs( sinh( cosh( tanh( Ans"],
  ["Memory", "MC MR M+ M-"],
];
function Pad({ advanced }: { advanced: boolean }) {
  const [group, select] = useState(-1);
  const [input, set] = useState(""),
    [deg, D] = useState(true),
    [memory, M] = useState(0),
    [ans, A] = useState(0),
    [history, H] = useState<string[]>([]),
    [done, F] = useState(false);
  let value = 0,
    error = "";
  try {
    value = evaluate(input || "0", deg, ans);
  } catch (e) {
    error = (e as Error).message;
  }
  function press(k: string) {
    if (k === "=") {
      if (!error && input && !done) {
        H([`${input} = ${value}`, ...history].slice(0, 25));
        A(value);
        set(String(value));
        F(true);
      }
      return;
    }
    if (k === "MC") return M(0);
    if (k === "M+" || k === "M-") {
      const next = memory + (k === "M+" ? value : -value);
      if (!error && Number.isFinite(next)) M(next);
      return;
    }
    set(
      k === "AC"
        ? ""
        : k === "⌫"
          ? input.slice(0, -1)
          : (done && !["+", "−", "×", "÷", "^", "!", "^2", "^3"].includes(k)
              ? ""
              : input) +
            (k === "MR"
              ? `(${memory})`
              : k.replace("×", "*").replace("÷", "/").replace("−", "-")),
    );
    F(false);
  }
  const keys = (list: string) => (
    <div className={s.keys}>
      {list.split(" ").map((k) => (
        <button
          key={k}
          data-key={k}
          aria-label={
            k === "⌫"
              ? "Delete last character"
              : k === "AC"
                ? "All clear"
                : undefined
          }
          onClick={() => press(k)}
        >
          {k === "sqrt("
            ? "√"
            : k === "^2"
              ? "x²"
              : k === "^3"
                ? "x³"
                : k === "^"
                  ? "xʸ"
                  : k.replace(/\($/, "") || k}
        </button>
      ))}
    </div>
  );
  return (
    <>
      <div className={s.expression}>
        <input
          aria-label="Expression"
          placeholder="0"
          value={input}
          onChange={(e) => {
            F(false);
            set(e.target.value);
          }}
          onKeyDown={(e) => {
            if (["Enter", "=", "Escape"].includes(e.key)) {
              e.preventDefault();
              press(e.key === "Escape" ? "AC" : "=");
            }
          }}
        />
      </div>
      {advanced && (
        <>
          <div className={s.modes}>
            <button title="Switch angle unit" onClick={() => D(!deg)}>
              {deg ? "DEG" : "RAD"}
            </button>
            {groups.map(([name], i) => (
              <button
                key={name}
                aria-expanded={group === i}
                onClick={() => select(group === i ? -1 : i)}
              >
                {name}
              </button>
            ))}
          </div>
          {group >= 0 && (
            <div className={s.functions}>
              {keys(groups[group][1])}
              {group === 0 && (
                <small>root(value, degree) · base(value, log base)</small>
              )}
              {group === 2 && <small>Memory: {memory}</small>}
            </div>
          )}
        </>
      )}
      {keys("AC ( ) ⌫ 7 8 9 ÷ 4 5 6 × 1 2 3 − 0 . = +")}
      <Result
        label="Result"
        value={Number(value.toPrecision(13)).toString()}
        copy={String(value)}
        error={error}
      />
      <details>
        <summary>History · {history.length}</summary>
        {history.map((x, i) => (
          <p key={i}>{x}</p>
        ))}
        <button onClick={() => H([])}>Clear history</button>
      </details>
    </>
  );
}
function Converter({ units: u }: { units: Record<string, number> }) {
  const names = Object.keys(u),
    [pair, P] = useState(names.slice(0, 2)),
    [x, X] = useState("1"),
    [side, S] = useState(0),
    [digits, D] = useState(6);
  let error = "",
    result = "";
  const get = (name: string) => {
    check(x.trim(), "Enter a value.");
    const v = convert(Number(x), pair[side], name, u);
    return Math.abs(v) < 10 ** -digits && v !== 0
      ? v.toExponential(digits)
      : String(Number(v.toFixed(digits)));
  };
  try {
    result = get(pair[1 - side]);
  } catch (e) {
    error = (e as Error).message;
  }
  return (
    <>
      {pair.map((a, i) => (
        <div className={s.conversion} key={i}>
          {i === 1 && (
            <button
              aria-label="Swap units"
              onClick={() => P([...pair].reverse())}
            >
              <span>⇅</span> Swap
            </button>
          )}
          <label>
            {side === i ? "From" : "To"}
            <select
              value={a}
              onChange={(e) =>
                P(pair.map((v, j) => (j === i ? e.target.value : v)))
              }
            >
              {names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <input
            aria-label={`${a} value ${i + 1}`}
            type="number"
            value={side === i ? x : result}
            onChange={(e) => {
              X(e.target.value);
              S(i);
            }}
          />
        </div>
      ))}
      <label>
        Decimal places: {digits}
        <input
          type="range"
          min="0"
          max="12"
          value={digits}
          onChange={(e) => D(+e.target.value)}
        />
      </label>
      <Result
        label={`Converted · ${pair[1 - side]}`}
        value={result}
        error={error}
      />
      {!error && (
        <>
          <details>
            <summary>All equivalents</summary>
            {names.map((n) => (
              <p key={n}>
                {(() => {
                  try {
                    return get(n);
                  } catch {
                    return "Out of range";
                  }
                })()}{" "}
                {n}
              </p>
            ))}
          </details>
        </>
      )}
    </>
  );
}
function Fields({ t }: { t: Tool }) {
  const [v, V] = useState(t.defaults.map(String)),
    [currency, C] = useState("INR");
  let out: Output = {},
    error = "";
  try {
    check(
      v.every((x) => x.trim() && Number.isFinite(+x)),
      "Complete every field.",
    );
    const data = t.run!(...v.map(Number));
    Object.values(data).forEach((x) => typeof x === "number" && finite(x));
    out = data;
  } catch (e) {
    error = (e as Error).message;
  }
  const format = (x: number | string) =>
    typeof x === "number"
      ? x.toLocaleString(
          currency === "INR" ? "en-IN" : "en-US",
          t.money
            ? { style: "currency", currency }
            : {
                maximumSignificantDigits: 12,
              },
        )
      : x;
  return (
    <>
      <div className={s.fields}>
        {["Finance", "Business"].includes(t.group) && (
          <label>
            Currency
            <select value={currency} onChange={(e) => C(e.target.value)}>
              {["INR", "USD", "EUR", "GBP", "JPY", "AED"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        )}
        {t.fields.map((f, i) => (
          <label key={f}>
            {f}
            {t.choices?.[f] ? (
              <select
                value={v[i]}
                onChange={(e) =>
                  V(v.map((x, j) => (i === j ? e.target.value : x)))
                }
              >
                {Object.entries(t.choices[f]).map(([name, value]) => (
                  <option key={name} value={value}>
                    {name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                step="any"
                value={v[i]}
                onChange={(e) =>
                  V(v.map((x, j) => (i === j ? e.target.value : x)))
                }
              />
            )}
          </label>
        ))}
      </div>
      <Result
        label={Object.keys(out)[0] ?? "Result"}
        value={format(Object.values(out)[0] ?? "")}
        error={error}
        copy={Object.entries(out)
          .map(([k, x]) => `${k}: ${x}`)
          .join("\n")}
      />
      {Object.entries(out)
        .slice(1)
        .map(([f, x]) => (
          <div className={s.row} key={f}>
            <span>{f}</span>
            <strong>{format(x)}</strong>
          </div>
        ))}
    </>
  );
}
export function Widget({
  t,
  standalone = false,
}: {
  t: Tool;
  standalone?: boolean;
}) {
  const [version, R] = useState(0);
  return (
    <div className={s.panel}>
      <div className={s.toolbar}>
        <span>{t.name}</span>
        <button onClick={() => R(version + 1)}>↺ Reset</button>
      </div>
      <div key={version}>
        {t.units ? (
          <Converter units={t.units} />
        ) : t.run ? (
          <Fields t={t} />
        ) : (
          <Pad advanced={t.slug === "scientific"} />
        )}
      </div>
      {(!standalone || t.slug === "standard") && (
        <PortalLink
          href={
            "/calculators/" + (t.slug === "standard" ? "scientific" : t.slug)
          }
        >
          {t.slug === "standard" ? "Scientific" : t.name} ↗
        </PortalLink>
      )}
    </div>
  );
}
export function Showcase() {
  const [mode, M] = useState(0),
    tools = [...mini, lengthTool];
  return (
    <section className={`${s.wrap} ${s.hero}`}>
      <div>
        <small>CALCULATOR HUB</small>
        <h2>
          Numbers.
          <br />
          Made simple.
        </h2>
        <p>Try a quick calculation, compare payments or switch units.</p>
        <PortalLink href="/calculators">Explore calculators ↗</PortalLink>
      </div>
      <div>
        <select
          aria-label="Calculator mode"
          value={mode}
          onChange={(e) => M(+e.target.value)}
        >
          {tools.map((t, i) => (
            <option key={t.slug} value={i}>
              {t.name}
            </option>
          ))}
        </select>
        <Widget key={mode} t={tools[mode]} />
      </div>
    </section>
  );
}
