"use client";
import Image from "next/image";
import { useState } from "react";
import s from "./Shop.module.css";

export function ShopProductImage({
  name,
  src,
}: {
  name: string;
  src?: string;
}) {
  const [failed, setFailed] = useState<string>();
  return src && src !== failed ? (
    <Image
      className={s.image}
      src={src}
      onError={() => setFailed(src)}
      width={320}
      height={200}
      alt={name}
      unoptimized
    />
  ) : (
    <span className={s.fallback}>Image unavailable</span>
  );
}
