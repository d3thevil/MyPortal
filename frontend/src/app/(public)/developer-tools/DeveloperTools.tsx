"use client";
import { useEffect, useRef, useState } from "react";
import { Alert, Button } from "@mui/material";
import {
  tools,
  modes,
  convert,
  beautify,
  colorValues,
  compare,
  type Tool,
} from "./transforms";
import s from "./tools.module.css";
import { ToolHero } from "@/components/ToolHero";
import dynamic from "next/dynamic";
import PlayArrow from "@mui/icons-material/PlayArrow";
const Markdown = dynamic(() => import("./Markdown"));
const Playground = dynamic(() => import("./Playground"), {
  ssr: false,
  loading: () => <span role="status">Loading editor…</span>,
});

export default function DeveloperTools() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const compiler = "JavaScript Compiler";
  const [query, search] = useState(""),
    [selected, select] = useState<Tool>("json");
  const matches = tools.filter((t) =>
    t.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  const found = "javascript compiler js playground run code".includes(
    query.trim().toLowerCase(),
  );
  return (
    <div className={s.page}>
      <ToolHero
        kind="code"
        label={`${tools.length + 1} utilities · No sign-in`}
      >
        <Button
          variant="contained"
          sx={{
            mt: 2.5,
            borderRadius: "3rem",
            minHeight: 46,
            px: 2.5,
            background: "linear-gradient(120deg,#f5f0ff,#baa6ff)",
            color: "#21163e",
            boxShadow: "0 5px #7054ad",
          }}
          startIcon={<PlayArrow />}
          onClick={() => setOpen(true)}
        >
          Open {compiler}
        </Button>
      </ToolHero>
      {open && (
        <Playground
          initial={draft}
          close={(value) => {
            setDraft(value);
            setOpen(false);
          }}
        />
      )}
      <div className={s.layout}>
        <nav aria-label="Developer tools">
          <input
            type="search"
            placeholder="Find a tool…"
            aria-label="Find a tool"
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (matches.length) select(matches[0][0]);
                else if (found) setOpen(true);
              }
            }}
          />
          <div>
            {matches.map(([id, name, icon]) => (
              <button
                key={id}
                aria-pressed={selected === id}
                onClick={() => select(id)}
              >
                <span aria-hidden="true">{icon}</span>
                {name}
              </button>
            ))}
            {found && (
              <button onClick={() => setOpen(true)}>
                <span aria-hidden="true">JS</span>
                {compiler}
              </button>
            )}
            {!matches.length && !found && (
              <p>
                No tools found.{" "}
                <Button onClick={() => search("")}>Clear search</Button>
              </p>
            )}
          </div>
        </nav>
        {tools.map((t) =>
          t[0] === selected ? <Workspace key={t[0]} tool={t} /> : null,
        )}
      </div>
    </div>
  );
}
const sample =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.";
function Workspace({ tool }: { tool: (typeof tools)[number] }) {
  const [id, name, , hint] = tool,
    options = modes[id];
  const [mode, setMode] = useState(options?.[0] ?? ""),
    [text, setText] = useState(id === "color" ? "#c2b5ff" : ""),
    [other, setOther] = useState(""),
    [flags, setFlags] = useState("g"),
    [count, setCount] = useState("1"),
    [first, setFirst] = useState("#463796"),
    [last, setLast] = useState("#227f91"),
    [angle, setAngle] = useState("120");
  const [result, show] = useState(""),
    [error, fail] = useState(""),
    [busy, setBusy] = useState(false),
    [notice, notify] = useState("");
  const worker = useRef<Worker | null>(null);
  useEffect(() => () => worker.current?.terminate(), []);
  const generator = id === "uuid" || id === "lorem",
    gradient = id === "gradient",
    markdown = id === "markdown",
    live = id === "count" || id === "case" || id === "time" || gradient;
  const css =
    mode === "Radial"
      ? `radial-gradient(circle, ${first}, ${last})`
      : `linear-gradient(${angle}deg, ${first}, ${last})`;
  let output = result,
    problem = error;
  try {
    if (gradient) output = `background: ${css};`;
    else if (live) output = convert(id, text, mode);
  } catch (e) {
    problem = (e as Error).message;
  }
  function changed() {
    show("");
    fail("");
    notify("");
  }
  function runRegex() {
    return new Promise<string>((resolve, reject) => {
      const w = new Worker("/regex-worker.js");
      worker.current = w;
      const stop = () => {
        clearTimeout(timer);
        w.terminate();
        worker.current = null;
      };
      const timer = setTimeout(() => {
        stop();
        reject(Error("Test timed out. Try a simpler pattern."));
      }, 1500);
      w.onerror = () => {
        stop();
        reject(Error("Could not start the regex tester."));
      };
      w.onmessage = ({ data }) => {
        stop();
        if (data.error) reject(Error(data.error));
        else resolve(data.output);
      };
      w.postMessage({ text, pattern: other, flags });
    });
  }
  async function run() {
    changed();
    setBusy(true);
    try {
      if (generator) {
        const n = Number(count);
        if (!Number.isInteger(n) || n < 1 || n > 100)
          throw Error("Choose a quantity from 1 to 100.");
        show(
          Array.from({ length: n }, () =>
            id === "uuid" ? crypto.randomUUID() : sample,
          ).join(id === "uuid" ? "\n" : "\n\n"),
        );
      } else if (id === "regex") show(await runRegex());
      else if (id === "diff") show(compare(text, other));
      else if (id === "color") show(colorValues(text));
      else if (id === "code") show(await beautify(text, mode));
      else {
        if (!text) throw Error("Enter some text first.");
        show(convert(id, text, mode));
        if (id === "json") notify("Valid JSON");
      }
    } catch (e) {
      fail(e instanceof Error ? e.message : "Check your input.");
    } finally {
      setBusy(false);
    }
  }
  const action = generator
    ? "Generate"
    : id === "json"
      ? "Validate & format"
      : id === "diff"
        ? "Compare"
        : id === "code"
          ? "Beautify"
          : id === "regex"
            ? "Test regex"
            : id === "color"
              ? "Convert"
              : mode;
  const date = mode === "Date to Unix";
  function now() {
    const d = new Date();
    setText(
      date
        ? new Date(+d - d.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 19)
        : String(mode === "Seconds" ? Math.floor(+d / 1000) : +d),
    );
    changed();
  }
  const short = id === "time" || id === "color";
  const outputText = markdown ? text : output;
  return (
    <section className={s.workspace}>
      <h2>{name}</h2>
      <p>{hint}</p>
      <fieldset disabled={busy} onChange={changed}>
        <div className={s.row}>
          {options && (
            <label>
              Mode
              <select
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value);
                  if (id === "time") setText("");
                }}
              >
                {options.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
          )}
          {generator && (
            <label>
              {id === "uuid" ? "Quantity" : "Paragraphs"}
              <input
                type="number"
                min={1}
                max={100}
                value={count}
                onChange={(e) => setCount(e.target.value)}
              />
            </label>
          )}
          {id === "regex" && (
            <>
              <label>
                Pattern
                <input
                  placeholder="[a-z]+"
                  maxLength={1000}
                  value={other}
                  onChange={(e) => setOther(e.target.value)}
                />
              </label>
              <label>
                Flags
                <input
                  maxLength={9}
                  value={flags}
                  onChange={(e) => setFlags(e.target.value)}
                />
              </label>
            </>
          )}
          {gradient && (
            <>
              <label>
                Start
                <input
                  type="color"
                  value={first}
                  onChange={(e) => setFirst(e.target.value)}
                />
              </label>
              <label>
                End
                <input
                  type="color"
                  value={last}
                  onChange={(e) => setLast(e.target.value)}
                />
              </label>
              {mode === "Linear" && (
                <label>
                  Angle · {angle}°
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={angle}
                    onChange={(e) => setAngle(e.target.value)}
                  />
                </label>
              )}
            </>
          )}
          {id === "time" && <Button onClick={now}>Now</Button>}
          {id === "color" && (
            <label>
              Picker
              <input
                type="color"
                value={/^#[a-f\d]{6}$/i.test(text) ? text : "#c2b5ff"}
                onChange={(e) => setText(e.target.value)}
              />
            </label>
          )}
        </div>
        {gradient && <div className={s.swatch} style={{ background: css }} />}
        {id === "color" && result && (
          <div
            className={s.swatch}
            style={{ background: result.split("\n")[0] }}
          />
        )}
        {!generator && !gradient && (
          <div className={s.inputs}>
            <label>
              {id === "diff"
                ? "Original"
                : date
                  ? "Local date and time"
                  : "Input"}
              {short ? (
                <input
                  type={date ? "datetime-local" : "text"}
                  step={date ? 1 : undefined}
                  maxLength={100}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              ) : (
                <textarea
                  spellCheck={false}
                  placeholder="Type or paste here…"
                  maxLength={markdown ? 20000 : 100000}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              )}
            </label>
            {id === "diff" && (
              <label>
                Revised
                <textarea
                  spellCheck={false}
                  maxLength={100000}
                  value={other}
                  onChange={(e) => setOther(e.target.value)}
                />
              </label>
            )}
          </div>
        )}
        <div className={s.row}>
          {!live && !markdown && (
            <Button variant="contained" loading={busy} onClick={run}>
              {action}
            </Button>
          )}
          <Button
            onClick={() => {
              changed();
              setText(id === "color" ? "#c2b5ff" : "");
              setOther("");
              setCount("1");
              setFlags("g");
              setMode(options?.[0] ?? "");
              setAngle("120");
              setFirst("#463796");
              setLast("#227f91");
            }}
          >
            Reset
          </Button>
          <Button
            disabled={!outputText}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(outputText);
                notify("Copied");
              } catch {
                notify("Clipboard unavailable. Select the text to copy.");
              }
            }}
          >
            {markdown ? "Copy Markdown" : "Copy result"}
          </Button>
          <span role="status">{notice}</span>
        </div>
      </fieldset>
      {problem && <Alert severity="error">{problem}</Alert>}
      <h3>{markdown ? "Preview" : "Result"}</h3>
      {markdown ? (
        <div className={s.preview}>
          <Markdown text={text} />
        </div>
      ) : (
        <pre className={s.output} aria-label="Result">
          {output || "Your result will appear here."}
        </pre>
      )}
    </section>
  );
}
