"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { useMediaQuery } from "@mui/material";
import s from "./home.module.css";

export default function FeatureGallery({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [touching, setTouching] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const start = useRef<{ clientX: number; clientY: number } | null>(null);
  const swiped = useRef(false);

  useEffect(() => {
    if (!grid.current) return;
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
  }, []);

  useEffect(() => {
    if (reduced || paused || !visible || touching) return;
    const id = window.setTimeout(() => setIndex((index + 1) % count), 5500);
    return () => window.clearTimeout(id);
  }, [reduced, paused, visible, touching, index, count]);

  function move(step: number) {
    setIndex((current) => (current + step + count) % count);
  }

  return (
    <div
      role="group"
      aria-label="Featured tools"
      aria-roledescription="carousel"
      className={s.carousel}
      data-visible={visible}
      data-running={visible && !paused && !touching && !reduced}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        if (grid.current?.contains(event.target as Node))
          grid.current.focus({ preventScroll: true });
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <div
        className={s.grid}
        ref={grid}
        tabIndex={-1}
        onPointerDown={() => {
          swiped.current = false;
        }}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(event) => {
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
            inert={index !== i}
            aria-label={`${i + 1} of ${count}`}
            aria-roledescription="slide"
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
            {i === index && <span aria-hidden="true" className={s.progress} />}
          </article>
        ))}
      </div>
      <div
        className={s.controls}
        onPointerMove={(event) => {
          const button = event.target;
          if (
            event.pointerType === "mouse" &&
            button instanceof HTMLButtonElement &&
            !reduced
          ) {
            button.style.setProperty(
              "--pointer-y",
              `${event.nativeEvent.offsetY}px`,
            );
          }
        }}
      >
        <button
          type="button"
          aria-label="Previous feature"
          onClick={() => move(-1)}
        >
          <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span
          className={s.counter}
          aria-live={paused || reduced ? "polite" : "off"}
        >
          {index + 1} / {count}
        </span>
        <button type="button" aria-label="Next feature" onClick={() => move(1)}>
          <svg
            aria-hidden="true"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
