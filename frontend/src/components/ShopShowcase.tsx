import { useState } from "react";
import { PortalLink } from "./PortalLink";
import { ShopProductImage } from "./ShopProductImage";
import { money, type Product } from "@/services/shop";
import s from "./Shop.module.css";

export function ShopShowcase({ products }: { products: Product[] }) {
  const [index, setIndex] = useState(0);
  const current = index % Math.max(1, products.length),
    p = products[current];
  return (
    <header className={`${s.mast} ${s.showroom}`}>
      <div>
        <PortalLink href="/dashboard">← Dashboard</PortalLink>
        <p className={s.eyebrow}>MYPORTAL / ELECTRONICS</p>
        <h1>Electronics shop</h1>
        <p>Explore phones, home theater and audio gear.</p>
        {p && (
          <div className={s.spotlight}>
            <div aria-live="polite" aria-atomic="true">
              <small>IN THE SPOTLIGHT</small>
              <strong>{p.name}</strong>
              <span>
                {money(p.priceCents)} ·{" "}
                {p.stock ? `${p.stock} in stock` : "Sold out"}
              </span>
            </div>
            {products.length > 1 && (
              <div className={s.selector}>
                <button
                  type="button"
                  aria-label="Previous featured product"
                  onClick={() =>
                    setIndex((current + products.length - 1) % products.length)
                  }
                >
                  ←
                </button>
                <span>
                  {current + 1} / {products.length}
                </span>
                <button
                  type="button"
                  aria-label="Next featured product"
                  onClick={() => setIndex((current + 1) % products.length)}
                >
                  →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      {p && (
        <div className={s.stage} aria-hidden="true">
          <div className={s.plinth} />
          <div className={s.exhibit}>
            <ShopProductImage src={p.image} name={p.name} />
          </div>
        </div>
      )}
    </header>
  );
}
