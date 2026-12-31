"use client";
import { useState } from "react";
import LockRounded from "@mui/icons-material/LockRounded";
import { PortalLink } from "@/components/PortalLink";
import { HomeBannerAction } from "@/components/HomeBannerAction";
import s from "./home.module.css";
import d from "./discover.module.css";
import { ShortcutArt } from "./ShortcutArt";

const shortcuts = [
  [
    "loan",
    "Calculate monthly EMI",
    "Compare payments across loan terms.",
    "/calculators/emi",
  ],
  [
    "measure",
    "Convert measurements",
    "Switch between metric and imperial lengths.",
    "/calculators/length",
  ],
  [
    "photos",
    "Make a photo PDF",
    "Arrange your pictures in order, then export a single file.",
    "/pdf-tools/photos",
  ],
  [
    "merge",
    "Merge documents",
    "Combine a cover letter and résumé in one PDF.",
    "/pdf-tools/merge",
  ],
  [
    "compress",
    "Shrink a PDF",
    "Reduce the size of a large attachment before sending it.",
    "/pdf-tools/reduce",
  ],
  [
    "json",
    "Tidy up JSON",
    "Format a compact response so you can read each field.",
    "/developer-tools",
  ],
  [
    "calendar",
    "Set a deadline",
    "Give your next task a due date and priority.",
    "/dashboard?compose=1",
  ],
  [
    "weather",
    "Plan a weekend",
    "Compare the forecast for Saturday and Sunday.",
    "/weather",
  ],
] as const;

export default function Discover() {
  const [active, setActive] = useState(0);
  const [answer, setAnswer] = useState("");
  const [spent, setSpent] = useState(720);
  const [showSample, setShowSample] = useState(false);
  return (
    <div className={s.discover}>
      <section className={d.shelf} aria-labelledby="shortcuts-title">
        <div className={d.spotlight}>
          <h2 id="shortcuts-title">
            Shortcuts<span>.</span>
          </h2>
          <div className={d.orbit} aria-hidden="true">
            <div className={d.sphere}>
              <ShortcutArt key={active} kind={shortcuts[active][0]} />
            </div>
          </div>
        </div>
        <div className={d.index}>
          {shortcuts.map(([, title, copy, href], index) => (
            <div
              key={title}
              data-active={index === active}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
            >
              <small aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </small>
              <span>
                <PortalLink href={href}>
                  <strong>{title}</strong> <i aria-hidden="true">↗</i>
                </PortalLink>
                <span>{copy}</span>
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className={d.story} aria-labelledby="numbers-title">
        <div>
          <small>Calculator Hub</small>
          <h2 id="numbers-title">
            Numbers, <span>made simple.</span>
          </h2>
          <p>
            Compare monthly payments, convert measurements or solve an equation.
            Choose from 70 tools.
          </p>
          <PortalLink href="/calculators">Explore Calculator Hub →</PortalLink>
        </div>
        <div className={d.picks}>
          {[
            ["%", "Loan payments", "emi"],
            ["π", "Scientific math", "scientific"],
            ["↔", "Length conversion", "length"],
          ].map(([symbol, name, slug]) => (
            <div key={slug}>
              <b aria-hidden="true">{symbol}</b>
              <PortalLink href={`/calculators/${slug}`}>
                {name} <span aria-hidden="true">↗</span>
              </PortalLink>
            </div>
          ))}
        </div>
      </section>
      <section className={d.story}>
        <div>
          <small>JavaScript practice</small>
          <h2>
            What prints <span>first?</span>
          </h2>
          <p>
            Pick the first line of output. Then try more examples in the browser
            compiler.
          </p>
          <PortalLink href="/developer-tools">
            Open Developer Tools →
          </PortalLink>
        </div>
        <div className={d.editor}>
          <strong>●　●　●　　practice.js</strong>
          <pre>
            {
              'setTimeout(() => {\n  console.log("Later");\n}, 0);\n\nconsole.log("Now");'
            }
          </pre>
          {["Later", "Now"].map((value) => (
            <button
              key={value}
              aria-pressed={value === answer}
              onClick={() => setAnswer(value)}
            >
              {value}
            </button>
          ))}
          <p role="status">
            {answer &&
              (answer === "Now"
                ? "Correct! The timer waits until the current code finishes."
                : "Try again. A zero delay still queues the callback.")}
          </p>
        </div>
      </section>
      <section className={`${d.story} ${d.money}`}>
        <div>
          <small>Sample monthly budget</small>
          <h2>
            How much <span>is left?</span>
          </h2>
          <p>Move the slider to see how spending changes a $1,200 budget.</p>
          <label>
            Spending: ${spent}
            <input
              type="range"
              min="0"
              max="1200"
              step="10"
              value={spent}
              onChange={(e) => setSpent(e.target.valueAsNumber)}
            />
          </label>
          <PortalLink href="/expenses">Track my expenses →</PortalLink>
        </div>
        <div
          className={d.dial}
          style={{
            background: `conic-gradient(#b89aff ${spent / 12}%,#75e4df 0)`,
          }}
        >
          <output>
            ${1200 - spent}
            <small>remaining</small>
          </output>
        </div>
      </section>
      <section className={d.story} aria-labelledby="keynest-title">
        <div>
          <small>KeyNest · Password manager</small>
          <h2 id="keynest-title">
            Your passwords, <span>one vault.</span>
          </h2>
          <p>
            Sign in and unlock KeyNest with your PIN. Find a saved login by name
            or website, then reveal or copy just the password you need.
          </p>
          <PortalLink href="/keynest">Open KeyNest →</PortalLink>
        </div>
        <div className={`${d.editor} ${d.vault}`}>
          <div>
            <LockRounded aria-hidden="true" />
            <small>Sample login</small>
          </div>
          <strong>Personal email</strong>
          <span>alex@example.com</span>
          <code aria-live="polite">
            {showSample ? "Sample-Only!" : "••••••••••••"}
          </code>
          <button type="button" onClick={() => setShowSample(!showSample)}>
            {showSample ? "Hide" : "Reveal"} sample password
          </button>
        </div>
      </section>
      <section className={d.end}>
        <span className={`${s.planet} ${s.ocean}`} aria-hidden="true">
          <i />
        </span>
        <h2>
          Ready for <span>your day?</span>
        </h2>
        <p>Manage your tasks, monthly budget and passwords in MyPortal.</p>
        <div className={s.actions}>
          <HomeBannerAction />
        </div>
      </section>
    </div>
  );
}
