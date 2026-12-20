"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Alert, Button, Stack, TextField, Typography } from "@mui/material";
import { ShopProductImage } from "./ShopProductImage";
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
import s from "./Storefront.module.css";
import { authError } from "@/services/auth";
import {
  catalog,
  checkout,
  money,
  type Address,
  type Product,
} from "@/services/shop";

const blank: Address = {
  recipient: "",
  street: "",
  city: "",
  postalCode: "",
  country: "",
};
const example: Address = {
  recipient: "Alex Morgan",
  street: "123 Example Lane",
  city: "Sample City",
  postalCode: "00000",
  country: "United States",
};
const labels: Record<keyof Address, string> = {
  recipient: "Recipient name",
  street: "Street address",
  city: "City",
  postalCode: "Postal code",
  country: "Country",
};
export function DemoShop({ images }: { images: Record<string, string> }) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[] | null>(null),
    [cart, setCart] = useState<Record<string, number>>({}),
    [address, setAddress] = useState<Address>(blank),
    [step, setStep] = useState<"browse" | "checkout">("browse"),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [reload, setReload] = useState(0);
  const attempt = useRef(""),
    lock = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  const review = step === "checkout";
  function navigate(next: typeof step) {
    if (lock.current) return;
    setStep(next);
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    });
  }
  const categories = [...new Set((products ?? []).map((p) => p.category))];
  const visible = (products ?? []).filter(
    (p) =>
      (!category || category === p.category) &&
      `${p.name} ${p.description} ${p.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  useEffect(() => {
    const c = new AbortController();
    catalog(c.signal)
      .then((p) => {
        if (!c.signal.aborted) setProducts(p);
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(authError(e));
      });
    return () => c.abort();
  }, [reload]);
  const rows = (products ?? []).filter((p) => cart[p.sku] > 0);
  const total = rows.reduce((sum, p) => sum + p.priceCents * cart[p.sku], 0);
  const itemCount = rows.reduce((sum, p) => sum + cart[p.sku], 0);
  const ready = rows.length > 0 && rows.every((p) => cart[p.sku] <= p.stock);
  function quantity(p: Product, n: number) {
    if (lock.current) return;
    attempt.current = "";
    setError("");
    setCart((prev) => ({
      ...prev,
      [p.sku]: Math.max(0, Math.min(n, 99, p.stock)),
    }));
  }
  function stepper(p: Product) {
    const n = cart[p.sku] ?? 0;
    return (
      <div className={s.stepper} role="group" aria-label={`${p.name} quantity`}>
        <button
          type="button"
          disabled={busy || !n}
          aria-label={`Decrease ${p.name} quantity`}
          onClick={() => quantity(p, n - 1)}
        >
          −
        </button>
        <output aria-label={`${p.name} count`}>{n}</output>
        <button
          type="button"
          disabled={busy || n >= Math.min(p.stock, 99)}
          aria-label={`Increase ${p.name} quantity`}
          onClick={() => quantity(p, n + 1)}
        >
          +
        </button>
      </div>
    );
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (lock.current || !ready) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      attempt.current ||= crypto.randomUUID();
      const id = await checkout({
        key: attempt.current,
        address,
        payment: "COD",
        items: rows.map((p) => ({ sku: p.sku, quantity: cart[p.sku] })),
      });
      router.replace(`/shop/orders/${id}`);
    } catch (e) {
      setError(authError(e));
      setReload((i) => i + 1);
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Stack spacing={3}>
      <header className={review ? s.mast : `${s.mast} ${s.shopMast}`}>
        <div>
          <small>{review ? "02 · CHECKOUT" : "01 · COLLECTION"}</small>
          <Typography variant="h1" component="h1" tabIndex={-1} ref={title}>
            {review ? "Review your order" : "Everyday electronics"}
          </Typography>
          <p>
            {review
              ? "Review your cart and enter your delivery details."
              : "Choose your quantities, then continue to checkout."}
          </p>
        </div>
        {!review && (
          <Image
            className={s.shopEmblem}
            src="/shop/portal-bag.svg"
            alt=""
            width={300}
            height={200}
            unoptimized
          />
        )}
        {review && (
          <Button
            variant="outlined"
            disabled={busy}
            onClick={() => navigate("browse")}
          >
            ← Continue shopping
          </Button>
        )}
      </header>
      {error && (
        <Alert role="alert" severity="warning">
          {error}{" "}
          <Button
            onClick={() => {
              setError("");
              setReload((i) => i + 1);
            }}
          >
            Refresh inventory
          </Button>
        </Alert>
      )}
      {!products && !error && <p role="status">Loading products…</p>}
      <div className={review ? s.checkoutFlow : undefined}>
        {products && step === "browse" && (
          <section className={itemCount > 0 ? s.withCartDock : undefined}>
            <div className={s.tools}>
              <div>
                <Typography variant="h5" component="h2">
                  The collection
                </Typography>
              </div>
              <TextField
                type="search"
                size="small"
                label="Search products"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className={s.filters}>
              {["", ...categories].map((c) => (
                <Button
                  key={c}
                  aria-pressed={category === c}
                  variant={category === c ? "contained" : "outlined"}
                  onClick={() => setCategory(c)}
                >
                  {c || "All products"}
                </Button>
              ))}
            </div>
            <p role="status">
              {visible.length} {visible.length === 1 ? "product" : "products"}
            </p>
            {products.length > 0 && !visible.length && (
              <Alert
                severity="info"
                action={
                  <Button
                    onClick={() => {
                      setQuery("");
                      setCategory("");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              >
                No products match your selection.
              </Alert>
            )}
            {!products.length && (
              <Alert severity="info">No products are available yet.</Alert>
            )}
            <div className={s.collection}>
              {visible.map((p) => {
                const count = cart[p.sku] ?? 0;
                return (
                  <article key={p.sku} className={s.product}>
                    <div className={s.window}>
                      <ShopProductImage
                        sku={p.sku}
                        name={p.name}
                        src={images[p.sku]}
                      />
                      <small className={s.stock}>
                        {p.stock ? `${p.stock} in stock` : "Sold out"}
                      </small>
                    </div>
                    <div className={s.body}>
                      <small className={s.category}>{p.category}</small>
                      <Typography variant="h6" component="h3">
                        {p.name}
                      </Typography>
                      <Typography color="text.secondary">
                        {p.description}
                      </Typography>
                      <div className={s.buy}>
                        <div>
                          <strong>{money(p.priceCents)}</strong>
                          <small>Unit price</small>
                        </div>
                        {stepper(p)}
                      </div>
                      {count > 0 && (
                        <small className={s.selection}>
                          In your cart · {money(count * p.priceCents)}
                        </small>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
            {itemCount > 0 && (
              <aside className={s.cartDock} aria-label="Cart summary">
                <span>
                  {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
                  <strong>{money(total)}</strong>
                </span>
                <Button
                  variant="contained"
                  startIcon={<ShoppingBagOutlined />}
                  disabled={!ready}
                  onClick={() => navigate("checkout")}
                >
                  Checkout →
                </Button>
              </aside>
            )}
          </section>
        )}
        {products && step !== "browse" && (
          <aside
            id="shop-cart"
            tabIndex={-1}
            aria-label="Shopping cart"
            className={s.panel}
          >
            <Stack spacing={2}>
              <Typography component="h2" variant="h5">
                Your cart · {itemCount} {itemCount === 1 ? "item" : "items"}
              </Typography>
              {!rows.length && (
                <div>
                  <p>Your cart is empty.</p>
                  <Button
                    variant="contained"
                    onClick={() => navigate("browse")}
                  >
                    Explore products
                  </Button>
                </div>
              )}
              {rows.map((p) => (
                <Stack key={p.sku} className={s.bagRow}>
                  <div className={s.thumb}>
                    <ShopProductImage
                      sku={p.sku}
                      name={p.name}
                      src={images[p.sku]}
                    />
                  </div>
                  <div className={s.itemName}>
                    <strong>{p.name}</strong>
                    <span>
                      {cart[p.sku]} × {money(p.priceCents)}
                    </span>
                  </div>
                  <strong>{money(p.priceCents * cart[p.sku])}</strong>
                  <div className={s.actions}>
                    {stepper(p)}
                    <Button
                      disabled={busy}
                      aria-label={`Remove ${p.name}`}
                      onClick={() => quantity(p, 0)}
                    >
                      Remove
                    </Button>
                  </div>
                  {cart[p.sku] > p.stock && (
                    <span>Only {p.stock} available. Update your cart.</span>
                  )}
                </Stack>
              ))}
              <div className={s.total}>
                <span>Order total</span>
                <strong>{money(total)}</strong>
              </div>
              {products.some((p) => !cart[p.sku] && p.stock > 0) && (
                <label className={s.add}>
                  Add another product
                  <select
                    value=""
                    disabled={busy}
                    onChange={(e) => {
                      const p = products.find(
                        (item) => item.sku === e.target.value,
                      );
                      if (p) quantity(p, 1);
                    }}
                  >
                    <option value="">Choose a product…</option>
                    {products
                      .filter((p) => !cart[p.sku] && p.stock > 0)
                      .map((p) => (
                        <option key={p.sku} value={p.sku}>
                          {p.name} · {money(p.priceCents)}
                        </option>
                      ))}
                  </select>
                </label>
              )}
            </Stack>
          </aside>
        )}
        {review && (
          <section className={s.panel}>
            <Stack component="form" spacing={2} onSubmit={submit}>
              <Typography component="h2" variant="h5">
                Delivery details
              </Typography>
              <Alert severity="info">
                Orders are recorded only. Nothing will ship or be charged; you
                can use the sample address below.
              </Alert>
              <Button
                sx={{ alignSelf: "flex-start" }}
                disabled={busy}
                onClick={() => {
                  setAddress(example);
                  attempt.current = "";
                }}
              >
                Use sample address
              </Button>
              <div className={s.fields}>
                {(Object.keys(labels) as (keyof Address)[]).map((field) => (
                  <TextField
                    key={field}
                    label={labels[field]}
                    value={address[field]}
                    required
                    disabled={busy}
                    slotProps={{
                      htmlInput: {
                        maxLength: field === "postalCode" ? 20 : 160,
                      },
                    }}
                    onChange={(e) => {
                      attempt.current = "";
                      setAddress({ ...address, [field]: e.target.value });
                    }}
                  />
                ))}
              </div>
              <strong>Payment: Cash on delivery</strong>
              <Button
                sx={{ alignSelf: "flex-start" }}
                type="submit"
                disabled={busy || !ready}
                variant="contained"
              >
                {busy ? "Placing order…" : `Place order · ${money(total)}`}
              </Button>
            </Stack>
          </section>
        )}
      </div>
    </Stack>
  );
}
