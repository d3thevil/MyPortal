"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./ToolHero.module.css";

const themes = {
  weather: [
    "Weather",
    "",
    "Check current conditions, air quality and the seven-day forecast.",
  ],
  pdf: [
    "PDF",
    "Tools",
    "Turn photos into a PDF, combine documents or shrink a file. Everything stays on your device.",
  ],
  code: [
    "Developer",
    "Tools",
    "Run JavaScript, format JSON and compare text right in your browser.",
  ],
};

export function ToolHero({
  kind,
  label,
  children,
}: {
  kind: keyof typeof themes;
  label: string;
  children?: ReactNode;
}) {
  const art = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = art.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      node.dataset.visible = String(entry.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const [title, suffix, copy] = themes[kind];
  return (
    <div className={`${s.hero} ${s[kind]}`}>
      <div className={s.copy}>
        <small>{label}</small>
        <h1>
          {title} {suffix && <span>{suffix}</span>}
        </h1>
        <p>{copy}</p>
        {children}
      </div>
      <div ref={art} aria-hidden="true" className={s.art}>
        <div className={s.orbit} />
        <div className={s.model}>
          {kind === "weather" ? (
            <>
              <div className={s.sun} />
              <div className={s.cloud} />
              <div className={s.rain} />
            </>
          ) : kind === "pdf" ? (
            <>
              <div className={s.sheet} />
              <div className={s.sheet} />
              <div className={s.sheet}>
                <i />
                <strong>PDF</strong>
              </div>
            </>
          ) : (
            <>
              <div className={s.terminal}>
                <i />
                <span />
                <span />
                <span />
                <span />
              </div>
              <strong className={s.key}>&lt;/&gt;</strong>
            </>
          )}
        </div>
        <i className={s.moon} />
      </div>
    </div>
  );
}
