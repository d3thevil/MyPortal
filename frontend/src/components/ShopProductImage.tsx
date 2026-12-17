import Image from "next/image";
import s from "./Shop.module.css";

const art: Record<string, string> = {
  iphone: "iphone",
  "smart-tv": "smart-tv",
  headphones: "headphones",
  speaker: "speaker",
};
export function ShopProductImage({ sku, name }: { sku: string; name: string }) {
  const file = Object.hasOwn(art, sku) ? art[sku] : null;
  return file ? (
    <Image
      className={s.image}
      src={`/shop/${file}.svg`}
      width={320}
      height={200}
      alt={`${name} illustration`}
      unoptimized
    />
  ) : (
    <span className={s.fallback}>Image unavailable</span>
  );
}
