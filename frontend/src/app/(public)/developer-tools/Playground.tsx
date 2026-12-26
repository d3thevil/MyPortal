import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Button, Dialog } from "@mui/material";
import { beautify } from "./transforms";
import { examples, groups } from "./examples";
import { execute, type Line } from "./runner";
import s from "./play.module.css";

const words =
  "async await break case catch class const continue default else export false finally for from function if import in instanceof let new null of return static switch this throw true try typeof undefined var while yield console.log console.table console.warn console.error console.info Math Promise JSON.stringify JSON.parse setTimeout".split(
    " ",
  );
function highlight(code: string) {
  return code
    .split(
      /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`|\b(?:async|await|break|case|catch|class|const|continue|default|else|false|finally|for|function|if|in|instanceof|let|new|null|of|return|static|switch|this|throw|true|try|typeof|undefined|var|while|yield|console|Math|Promise|JSON|\d+)\b)/g,
    )
    .map((v, i) =>
      i % 2 ? (
        <span
          key={i}
          className={
            v.startsWith("/")
              ? s.comment
              : /^["'`]/.test(v)
                ? s.string
                : /^\d/.test(v)
                  ? s.number
                  : s.keyword
          }
        >
          {v}
        </span>
      ) : (
        v
      ),
    );
}
export default function Playground({
  initial,
  close,
}: {
  initial: string | null;
  close: (code: string) => void;
}) {
  const [code, edit] = useState(initial ?? examples["Hello world"]),
    [lines, setLines] = useState<Line[]>([]),
    [status, setStatus] = useState("Ready"),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState("Code"),
    [size, resize] = useState(16),
    [split, setSplit] = useState(56),
    [find, search] = useState(false),
    [needle, setNeedle] = useState(""),
    [replacement, replace] = useState(""),
    [prefix, suggest] = useState(""),
    [line, setLine] = useState(1);
  const input = useRef<HTMLTextAreaElement>(null),
    paint = useRef<HTMLPreElement>(null),
    gutter = useRef<HTMLPreElement>(null),
    stop = useRef<(() => void) | null>(null),
    query = useRef<HTMLInputElement>(null);
  useEffect(() => () => stop.current?.(), []);
  function reset(value: string) {
    stop.current?.();
    edit(value);
    setLines([]);
    setStatus("Ready");
    setTab("Code");
    suggest("");
    setLine(1);
  }
  function run() {
    if (stop.current) return;
    setBusy(true);
    setLines([]);
    setStatus("Running…");
    setTab("Output");
    suggest("");
    stop.current = execute(
      code,
      (item) => setLines((prev) => [...prev, item]),
      (msg) => {
        stop.current = null;
        setBusy(false);
        setStatus(msg);
      },
    );
  }
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    a.download = "main.js";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function format() {
    try {
      const formatted = await beautify(code, "JavaScript");
      if (input.current?.value === code) reset(formatted);
    } catch (e) {
      setStatus("Format error");
      setLines([{ kind: "error", text: String(e) }]);
      setTab("Output");
    }
  }
  function insert(value: string, offset = 0, back = 0) {
    const el = input.current!;
    el.focus();
    const start = el.selectionStart - back;
    el.setSelectionRange(start, el.selectionEnd);
    if (!document.execCommand("insertText", false, value)) {
      el.setRangeText(value, start, el.selectionEnd, "end");
      edit(el.value);
    }
    el.setSelectionRange(
      start + value.length - offset,
      start + value.length - offset,
    );
    suggest("");
  }
  function toggleSearch() {
    search(!find);
    setTab("Code");
    requestAnimationFrame(() => query.current?.focus());
  }
  function shortcuts(e: KeyboardEvent) {
    const mod = e.metaKey || e.ctrlKey,
      k = e.key.toLowerCase();
    if (mod && k === "enter") run();
    else if (mod && k === "s") download();
    else if (mod && k === "f") toggleSearch();
    else if (e.shiftKey && e.altKey && e.code === "KeyF") void format();
    else return;
    e.preventDefault();
  }
  const choices = prefix
    ? words.filter((w) => w.startsWith(prefix) && w !== prefix).slice(0, 4)
    : [];
  function typing(e: KeyboardEvent<HTMLTextAreaElement>) {
    const el = e.currentTarget,
      before = code.slice(0, el.selectionStart),
      after = code.slice(el.selectionEnd),
      current = before.split("\n").pop()!,
      pair: Record<string, string> = {
        "(": ")",
        "[": "]",
        "{": "}",
        '"': '"',
        "'": "'",
        "`": "`",
      };
    if (e.nativeEvent.isComposing) return;
    if ((e.ctrlKey || e.metaKey) && e.key === "/") {
      const start = before.length - current.length,
        end = code.indexOf("\n", el.selectionEnd);
      const block = code.slice(start, end < 0 ? undefined : end);
      el.setSelectionRange(start, start + block.length);
      insert(
        block.split("\n").every((l) => l.startsWith("//"))
          ? block.replace(/^\/\/ ?/gm, "")
          : block.replace(/^/gm, "// "),
      );
    } else if (e.metaKey || e.ctrlKey || e.altKey) return;
    else if (e.key === "Tab" && !e.shiftKey && choices.length)
      insert(choices[0], 0, prefix.length);
    else if (e.key === "Enter") {
      const pad = current.match(/^\s*/)?.[0] ?? "",
        extra = /[({[]$/.test(before) ? "  " : "",
        tail = extra && /^[)}\]]/.test(after) ? "\n" + pad : "";
      insert("\n" + pad + extra + tail, tail.length);
    } else if (")]}'\"`".includes(e.key) && after.startsWith(e.key))
      el.setSelectionRange(el.selectionEnd + 1, el.selectionEnd + 1);
    else if (Object.hasOwn(pair, e.key) && (!after || /^[\s)}\]]/.test(after)))
      insert(
        e.key + code.slice(el.selectionStart, el.selectionEnd) + pair[e.key],
        1,
      );
    else {
      suggest("");
      return;
    }
    e.preventDefault();
    e.stopPropagation();
  }
  function next() {
    const el = input.current!;
    let index = code.indexOf(needle, el.selectionEnd);
    if (index < 0) index = code.indexOf(needle);
    if (index < 0) {
      setStatus("No match");
      return;
    }
    el.focus();
    el.setSelectionRange(index, index + needle.length);
    el.scrollTop = Math.max(
      0,
      (code.slice(0, index).split("\n").length - 3) * size * 1.6,
    );
  }
  return (
    <Dialog
      fullScreen
      open
      aria-labelledby="js-title"
      onClose={() => close(code)}
      onKeyDown={shortcuts}
      transitionDuration={0}
    >
      <div className={s.shell} data-tab={tab}>
        <div className={s.head}>
          <strong id="js-title">JavaScript Compiler</strong>
          <Button onClick={() => close(code)}>Close ✕</Button>
        </div>
        <div className={s.bar}>
          <Button
            variant="contained"
            color={busy ? "error" : "primary"}
            onClick={() => (busy ? stop.current?.() : run())}
          >
            {busy ? "■ Stop" : "▶ Run"}
          </Button>
          <select
            aria-label="Examples"
            value=""
            onChange={(e) => reset(examples[e.target.value])}
          >
            <option value="" disabled>
              Examples ({Object.keys(examples).length})
            </option>
            {Object.entries(groups).map(([topic, items]) => (
              <optgroup key={topic} label={topic}>
                {Object.keys(items).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <Button onClick={format}>Format</Button>
          <Button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                setStatus("Copied");
              } catch {
                setStatus("Copy unavailable");
              }
            }}
          >
            Copy
          </Button>
          <Button onClick={download}>Download</Button>
          <Button onClick={toggleSearch}>Find</Button>
          <Button onClick={() => reset(examples["Hello world"])}>Reset</Button>
          <select
            aria-label="Font size"
            value={size}
            onChange={(e) => resize(Number(e.target.value))}
          >
            {[12, 14, 16, 18, 20, 24].map((n) => (
              <option key={n} value={n}>
                {n}px
              </option>
            ))}
          </select>
          <input
            className={s.slider}
            type="range"
            aria-label="Editor width"
            min="30"
            max="75"
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
          />
        </div>
        <div className={s.tabs}>
          {["Code", "Output"].map((t) => (
            <Button key={t} aria-pressed={tab === t} onClick={() => setTab(t)}>
              {t}
            </Button>
          ))}
        </div>
        {find && (
          <div className={s.bar}>
            <input
              ref={query}
              placeholder="Find"
              aria-label="Find text"
              value={needle}
              onChange={(e) => setNeedle(e.target.value)}
            />
            <Button disabled={!needle} onClick={next}>
              Next
            </Button>
            <input
              placeholder="Replace"
              aria-label="Replacement"
              value={replacement}
              onChange={(e) => replace(e.target.value)}
            />
            <Button
              disabled={!needle}
              onClick={() => {
                const parts = code.split(needle);
                if (
                  code.length +
                    (parts.length - 1) * (replacement.length - needle.length) >
                  100000
                )
                  setStatus("Too large");
                else reset(parts.join(replacement));
              }}
            >
              Replace all
            </Button>
          </div>
        )}
        <div
          className={s.panels}
          style={{ gridTemplateColumns: `${split}% 1fr`, fontSize: size }}
        >
          <section className={s.editor}>
            <div className={s.caption}>
              main.js <span>Ctrl / ⌘ + Enter to run</span>
            </div>
            <div className={s.area}>
              <pre aria-hidden="true" ref={gutter}>
                {code
                  .split("\n")
                  .map((_, i) => i + 1)
                  .join("\n")}
              </pre>
              <div>
                <pre aria-hidden="true" ref={paint}>
                  {highlight(code)}
                  {"\n"}
                </pre>
                <textarea
                  ref={input}
                  aria-label="JavaScript code"
                  value={code}
                  spellCheck={false}
                  autoCorrect="off"
                  autoCapitalize="off"
                  wrap="off"
                  maxLength={100000}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    paint.current!.style.transform = `translate(${-el.scrollLeft}px,${-el.scrollTop}px)`;
                    gutter.current!.scrollTop = el.scrollTop;
                  }}
                  onKeyDown={typing}
                  onClick={() => suggest("")}
                  onSelect={(e) =>
                    setLine(
                      code.slice(0, e.currentTarget.selectionStart).split("\n")
                        .length,
                    )
                  }
                  onChange={(e) => {
                    edit(e.target.value);
                    suggest(
                      e.target.value
                        .slice(0, e.target.selectionStart)
                        .match(/[\w.]{2,}$/)?.[0] ?? "",
                    );
                  }}
                />
              </div>
            </div>
            {choices.length > 0 && (
              <div className={s.bar}>
                {choices.map((c) => (
                  <Button key={c} onClick={() => insert(c, 0, prefix.length)}>
                    {c}
                  </Button>
                ))}
              </div>
            )}
            <div className={s.symbols}>
              {["()", "{}", "[]", "=>", ";", '""'].map((v) => (
                <Button
                  key={v}
                  onClick={() => insert(v, v === "=>" || v === ";" ? 0 : 1)}
                >
                  {v}
                </Button>
              ))}
            </div>
          </section>
          <section className={s.console}>
            <div className={s.caption}>
              Output<Button onClick={() => setLines([])}>Clear</Button>
            </div>
            <div className={s.logs} role="log">
              {lines.length === 0 && !busy && (
                <small>
                  Use console.log() to print a result. Await async work before
                  the script ends.
                </small>
              )}
              {lines.map(({ kind, text }, i) => (
                <pre key={i} data-kind={kind}>
                  {text}
                </pre>
              ))}
            </div>
          </section>
        </div>
        <div className={s.foot}>
          <span role="status">{status}</span>
          <span>5 s limit · Ln {line}</span>
        </div>
      </div>
    </Dialog>
  );
}
