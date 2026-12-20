"use client";

import type { PointerEvent, ReactNode } from "react";
import styles from "./AuthPage.module.css";

function followPointer(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse") return;
  const stage = event.currentTarget;
  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  stage.style.setProperty("--pointer-x", String(x));
  stage.style.setProperty("--pointer-y", String(y));
}

function reset(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty("--pointer-x");
  event.currentTarget.style.removeProperty("--pointer-y");
}

export function AuthStage({ children }: { children: ReactNode }) {
  return (
    <div
      className={styles.stage}
      aria-hidden="true"
      onPointerMove={followPointer}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      {children}
    </div>
  );
}
