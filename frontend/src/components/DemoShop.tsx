"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { matchProducts, type ShopContent } from "@/services/shopCatalog";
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

const productRefreshMs = 5 * 60_000;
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
export function DemoShop({ content }: { content: ShopContent[] | null }) {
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
  const rows = (products ?? []).filter((p) => cart[p.sku] > 0);
  const review = step === "checkout" && rows.length > 0;
  useEffect(() => {
    if (review) return;
    let lastRefresh = Date.now();
    function refresh() {
      if (document.hidden || Date.now() - lastRefresh < productRefreshMs) return;
      lastRefresh = Date.now();
      router.refresh();
    }
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    const timer = window.setInterval(refresh, productRefreshMs);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [review, router]);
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
        if (c.signal.aborted) return;
        if (!content) {
          setProducts((previous) => previous ?? []);
          return;
        }
        const next = matchProducts(content, p);
        setProducts(next);
        setCategory((current) =>
          next.some((item) => item.category === current) ? current : "",
        );
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(authError(e));
      });
    return () => c.abort();
  }, [reload, content]);
  const total = rows.reduce((sum, p) => sum + p.priceCents * cart[p.sku], 0);
  const itemCount = rows.reduce((sum, p) => sum + cart[p.sku], 0);
  const ready = rows.length > 0 && rows.every((p) => cart[p.sku] <= p.stock);
  function quantity(p: Product, n: number) {
    if (lock.current) return;
    const next = Math.max(0, Math.min(n, 99, p.stock));
    if (review && !next && rows.length === 1) navigate("browse");
    attempt.current = "";
    setError("");
    setCart((prev) => ({
      ...prev,
      [p.sku]: next,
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
      <header className={`${s.mast} ${s.shopMast}`}>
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
          {review && (
            <Button
              sx={{ mt: 2 }}
              variant="outlined"
              disabled={busy}
              onClick={() => navigate("browse")}
            >
              ← Continue shopping
            </Button>
          )}
        </div>
        <Image
          className={s.shopEmblem}
          src="/shop/portal-bag.svg"
          alt=""
          width={300}
          height={200}
          unoptimized
        />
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
        {products && !review && (
          <section className={itemCount > 0 ? s.withCart : undefined}>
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
            <div className={s.summaryRow}>
              <span role="status">
                {visible.length} {visible.length === 1 ? "product" : "products"}
              </span>
              {itemCount > 0 && (
                <aside className={s.cartSummary} aria-label="Cart summary">
                  <span role="status" aria-atomic="true">
                    {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
                    <strong>{money(total)}</strong>
                  </span>
                  <Button
                    variant="contained"
                    startIcon={<ShoppingBagOutlined />}
                    disabled={!ready}
                    onClick={() => navigate("checkout")}
                  >
                    Checkout
                  </Button>
                </aside>
              )}
            </div>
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
              <Alert severity={content ? "info" : "warning"}>
                {content
                  ? "No products are available yet."
                  : "The shop is temporarily unavailable. Please refresh and try again."}
              </Alert>
            )}
            <div className={s.collection}>
              {visible.map((p) => {
                const count = cart[p.sku] ?? 0;
                return (
                  <article
                    key={p.sku}
                    className={s.product}
                    data-selected={count > 0}
                  >
                    <div
                      className={s.window}
                      onPointerMove={(event) => {
                        if (event.pointerType !== "mouse") return;
                        const surface = event.currentTarget;
                        const rect = surface.getBoundingClientRect();
                        surface.style.setProperty(
                          "--x",
                          String(
                            (event.clientX - rect.left) / rect.width - 0.5,
                          ),
                        );
                        surface.style.setProperty(
                          "--y",
                          String(
                            (event.clientY - rect.top) / rect.height - 0.5,
                          ),
                        );
                      }}
                    >
                      <ShopProductImage name={p.name} src={p.image} />
                    </div>
                    <div className={s.body}>
                      <div className={s.productMeta}>
                        <small className={s.category}>{p.category}</small>
                        <small className={p.stock ? s.stock : s.soldOut}>
                          {p.stock ? `${p.stock} in stock` : "Sold out"}
                        </small>
                      </div>
                      <Typography variant="h6" component="h3">
                        {p.name}
                      </Typography>
                      <Typography color="text.secondary">
                        {p.description}
                      </Typography>
                      <div className={s.buy}>
                        <div>
                          <strong>{money(p.priceCents)}</strong>
                          <small>
                            {count
                              ? `In cart · ${money(count * p.priceCents)}`
                              : "Unit price"}
                          </small>
                        </div>
                        {stepper(p)}
                      </div>
                      <Button
                        fullWidth
                        variant="contained"
                        type="button"
                        startIcon={<ShoppingBagOutlined />}
                        aria-label={`Buy now: ${p.name}`}
                        disabled={busy || p.stock < 1 || count > p.stock}
                        onClick={() => {
                          if (!count) quantity(p, 1);
                          navigate("checkout");
                        }}
                      >
                        Buy now
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
        {review && (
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
              {rows.map((p) => (
                <Stack key={p.sku} className={s.bagRow}>
                  <div className={s.thumb}>
                    <ShopProductImage name={p.name} src={p.image} />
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
