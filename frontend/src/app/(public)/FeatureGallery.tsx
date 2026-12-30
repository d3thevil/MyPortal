"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { useMediaQuery } from "@mui/material";
import s from "./home.module.css";

export default function FeatureGallery({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const mobile = useMediaQuery("(max-width: 740px)");
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [touching, setTouching] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const start = useRef<{ clientX: number; clientY: number } | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    if (!mobile || !grid.current) return;
    let onscreen = false;
    function sync() {
      setVisible(onscreen && !document.hidden);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        onscreen = entry.intersectionRatio >= 0.35;
        sync();
      },
      { threshold: 0.35 },
    );
    observer.observe(grid.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [mobile]);

  useEffect(() => {
    if (!mobile || reduced || paused || !visible || touching) return;
    const id = window.setTimeout(() => setIndex((index + 1) % count), 5500);
    return () => window.clearTimeout(id);
  }, [mobile, reduced, paused, visible, touching, index, count]);

  function move(step: number) {
    setIndex((current) => (current + step + count) % count);
  }

  return (
    <div
      role="group"
      aria-label="Featured tools"
      aria-roledescription={mobile ? "carousel" : undefined}
    >
      <div
        className={s.grid}
        ref={grid}
        onPointerDown={() => {
          swiped.current = false;
        }}
        onFocus={() => {
          if (mobile) setPaused(true);
        }}
        onTouchStart={(event) => {
          if (!mobile) return;
          swiped.current = false;
          start.current = event.touches.length === 1 ? event.touches[0] : null;
          setTouching(true);
        }}
        onTouchCancel={() => {
          start.current = null;
          setTouching(false);
        }}
        onTouchEnd={(event) => {
          setTouching(false);
          if (!start.current) return;
          const end = event.changedTouches[0];
          const dx = end.clientX - start.current.clientX;
          const dy = end.clientY - start.current.clientY;
          start.current = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
            swiped.current = true;
            move(dx < 0 ? 1 : -1);
          }
        }}
        onClickCapture={(event) => {
          if (swiped.current && event.detail > 0) {
            event.preventDefault();
            swiped.current = false;
          }
        }}
      >
        {slides.map((slide, i) => (
          <article
            key={i}
            className={s.tile}
            inert={mobile && index !== i}
            data-position={
              i === index
                ? "current"
                : i === (index + 1) % count
                  ? "next"
                  : i === (index + count - 1) % count
                    ? "previous"
                    : "hidden"
            }
          >
            {slide}
          </article>
        ))}
      </div>
      <div className={s.controls}>
        <button
          type="button"
          aria-label="Previous feature"
          onClick={() => move(-1)}
        >
          ←
        </button>
        <span aria-live={paused || reduced ? "polite" : "off"}>
          {index + 1} / {count}
        </span>
        <button type="button" aria-label="Next feature" onClick={() => move(1)}>
          →
        </button>
        {!reduced && (
          <button type="button" onClick={() => setPaused(!paused)}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>
    </div>
  );
}
