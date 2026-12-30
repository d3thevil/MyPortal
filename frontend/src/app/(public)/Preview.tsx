"use client";
import { useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@mui/material";
import { PortalLink } from "@/components/PortalLink";
import { evaluate } from "./calculators/core";
import s from "./home.module.css";

const modes = ["Tasks", "Budget", "JavaScript", "Calculator"];
function QuickMath({
  expression,
  setExpression,
}: {
  expression: string;
  setExpression: (value: string) => void;
}) {
  let result = "";
  try {
    result = expression.trim()
      ? Number(evaluate(expression).toPrecision(12)).toString()
      : "0";
  } catch {
    result = "Check expression";
  }
  return (
    <>
      <b>Quick calculation</b>
      <input
        aria-label="Quick calculation"
        value={expression}
        maxLength={300}
        onChange={(event) => setExpression(event.target.value)}
        onFocus={(event) => event.target.select()}
        onKeyDown={(event) => {
          if (event.key === "Enter" && Number.isFinite(Number(result)))
            setExpression(result);
        }}
      />
      <output aria-live="polite">= {result}</output>
      <PortalLink href="/calculators">Calculator Hub ↗</PortalLink>
    </>
  );
}
export default function Preview() {
  const [mode, setMode] = useState(0);
  const [expression, setExpression] = useState("125 * 8 + 50");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const preview = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  const touch = useRef<{ clientX: number; clientY: number } | null>(null);
  useEffect(() => {
    const el = preview.current;
    if (!el) return;
    let onscreen = false;
    const sync = () => setVisible(onscreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onscreen = entry.intersectionRatio >= 0.35;
        sync();
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  useEffect(() => {
    if (reduced || !visible || (editing && mode === 3)) return;
    const timer = window.setTimeout(
      () => setMode((mode + 1) % modes.length),
      5500,
    );
    return () => window.clearTimeout(timer);
  }, [mode, visible, reduced, editing]);
  return (
    <div
      className={s.preview}
      ref={preview}
      role="group"
      aria-roledescription="carousel"
      aria-label="Workspace previews"
    >
      <span className={`${s.planet} ${s.ringed}`} aria-hidden="true">
        <i />
      </span>
      <div
        className={s.stage}
        aria-hidden={mode !== 3}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        onTouchStart={(e) => {
          touch.current =
            e.touches.length === 1 && !(e.target instanceof HTMLInputElement)
              ? e.touches[0]
              : null;
        }}
        onTouchEnd={(e) => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const end = e.changedTouches[0],
            dx = end.clientX - start.clientX;
          if (
            Math.abs(dx) > 40 &&
            Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.4
          )
            setMode((mode + (dx < 0 ? 1 : -1) + modes.length) % modes.length);
        }}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse" || editing) return;
          const el = event.currentTarget,
            rect = el.getBoundingClientRect();
          el.style.setProperty(
            "--yaw",
            `${((event.clientX - rect.left) / rect.width) * 16 - 8}deg`,
          );
          el.style.setProperty(
            "--pitch",
            `${6 - ((event.clientY - rect.top) / rect.height) * 12}deg`,
          );
        }}
        onPointerLeave={({ currentTarget }) => {
          currentTarget.style.removeProperty("--yaw");
          currentTarget.style.removeProperty("--pitch");
        }}
      >
        <div className={s.stack}>
          <div className={s.screen}>
            <header>
              <b>MyPortal</b>
              <small>{mode === 3 ? "Live preview" : "Sample preview"}</small>
            </header>
            <div key={mode} className={s.content}>
              {mode === 0 ? (
                <>
                  <b>Today</b>
                  <div>
                    <span>✓</span> Review project brief
                  </div>
                  <div>
                    <span>✓</span> Send proposal
                  </div>
                  <div>○ &nbsp; Plan next week</div>
                </>
              ) : mode === 1 ? (
                <>
                  <b>Monthly budget</b>
                  <div>$720 spent of $1,200</div>
                  <div className={s.meter} />
                  <div>$480 remaining</div>
                </>
              ) : mode === 2 ? (
                <pre>
                  {
                    "const tasks = [true, true, false];\n\nconst done = tasks.filter(Boolean);\nconsole.log(done.length);\n\n→ 2"
                  }
                </pre>
              ) : (
                <QuickMath
                  expression={expression}
                  setExpression={setExpression}
                />
              )}
            </div>
          </div>
          <div key={mode} className={s.badge}>
            {["✓", "$", "</>", "±"][mode]}
          </div>
          <div className={s.stat}>
            {["2 of 3 done", "60% spent", "Output: 2", "Live math"][mode]}
          </div>
        </div>
      </div>
      <div
        className={s.switcher}
        role="group"
        aria-label="Sample workspace preview"
      >
        {modes.map((name, i) => (
          <button
            key={name}
            aria-pressed={mode === i}
            onClick={() => {
              setEditing(false);
              setMode(i);
            }}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
