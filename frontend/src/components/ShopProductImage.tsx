"use client";
import Image from "next/image";
import { useState } from "react";
import s from "./Shop.module.css";

const art: Record<string, string> = {
  iphone: "iphone",
  "smart-tv": "smart-tv",
  headphones: "headphones",
  speaker: "speaker",
};
export function ShopProductImage({
  sku,
  name,
  src,
}: {
  sku: string;
  name: string;
  src?: string;
}) {
  const [failed, setFailed] = useState<string>();
  const file = Object.hasOwn(art, sku) ? art[sku] : null;
  const remote = typeof src === "string" && src !== failed ? src : undefined;
  const image = remote ?? (file ? `/shop/${file}.svg` : undefined);
  return image ? (
    <Image
      className={s.image}
      src={image}
      onError={remote ? () => setFailed(remote) : undefined}
      width={320}
      height={200}
      alt={name}
      unoptimized
    />
  ) : (
    <span className={s.fallback}>Image unavailable</span>
  );
}
