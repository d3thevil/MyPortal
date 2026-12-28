"use client";
import { useState } from "react";
import s from "./home.module.css";

const modes = ["Tasks", "Budget", "JavaScript"];
export default function Preview() {
  const [mode, setMode] = useState(0);
  return (
    <div className={s.preview}>
      <div
        className={s.stage}
        aria-hidden="true"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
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
              <small>Sample preview</small>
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
              ) : (
                <pre>
                  {
                    "const tasks = [true, true, false];\n\nconst done = tasks.filter(Boolean);\nconsole.log(done.length);\n\n→ 2"
                  }
                </pre>
              )}
            </div>
          </div>
          <div key={mode} className={s.badge}>
            {["✓", "$", "</>"][mode]}
          </div>
          <div className={s.stat}>
            {["2 of 3 done", "60% spent", "Output: 2"][mode]}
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
            onClick={() => setMode(i)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
