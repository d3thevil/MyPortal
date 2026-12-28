"use client";

import { useEffect } from "react";
import s from "./home.module.css";

export default function ScrollReveals() {
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const running = new Map<Element, Animation>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target;
          if (!entry.isIntersecting || running.has(el)) continue;
          if (motion.matches || el.matches(":focus-within")) continue;
          const fromTop = entry.boundingClientRect.top < 0;
          const animation = el.animate(
            [
              {
                opacity: 0.25,
                translate: `0 ${fromTop ? -44 : 44}px`,
                scale: 0.97,
              },
              { opacity: 1, translate: "0 0", scale: 1 },
            ],
            { duration: 950, easing: "cubic-bezier(.2,.7,.2,1)" },
          );
          running.set(el, animation);
          animation.onfinish = () => running.delete(el);
        }
      },
      { rootMargin: "-65px 0px -5% 0px" },
    );
    function sync() {
      observer.disconnect();
      for (const animation of running.values()) animation.cancel();
      running.clear();
      if (motion.matches) return;
      document
        .querySelectorAll(
          `.${s.hero}, .${s.gallery} h2, .${s.tile}, .${s.discover} section, .${s.directory}`,
        )
        .forEach((el) => observer.observe(el));
    }
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      observer.disconnect();
      for (const animation of running.values()) animation.cancel();
    };
  }, []);
  return null;
}
