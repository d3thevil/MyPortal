"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Card,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { ShopProductImage } from "./ShopProductImage";
import { ShopShowcase } from "./ShopShowcase";
import { PortalLink } from "./PortalLink";
import s from "./Shop.module.css";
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
export function DemoShop() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[] | null>(null),
    [cart, setCart] = useState<Record<string, number>>({}),
    [address, setAddress] = useState<Address>(blank),
    [review, setReview] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [reload, setReload] = useState(0);
  const attempt = useRef(""),
    lock = useRef(false);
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
    attempt.current = "";
    setError("");
    setCart((prev) => ({
      ...prev,
      [p.sku]: Math.max(0, Math.min(n, 99, p.stock)),
    }));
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
      {!review ? (
        <ShopShowcase products={products ?? []} />
      ) : (
        <header className={s.mast}>
          <PortalLink href="/dashboard">← Dashboard</PortalLink>
          <h1>Checkout</h1>
          <p>
            Review your items and delivery details before placing your order.
          </p>
        </header>
      )}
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
      <div className={s.layout}>
        {products && !review && (
          <section>
            <Typography component="h2" variant="h5" sx={{ mb: 2 }}>
              Product catalog
            </Typography>
            {!products.length && (
              <Alert severity="info">No products are available yet.</Alert>
            )}
            <div className={s.grid}>
              {products.map((p) => {
                return (
                  <Card
                    key={p.sku}
                    className={s.product}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      borderRadius: 3,
                    }}
                  >
                    <div className={s.window}>
                      <ShopProductImage sku={p.sku} name={p.name} />
                    </div>
                    <div className={s.body}>
                      <small className={s.category}>{p.category}</small>
                      <Typography variant="h6" component="h3">
                        {p.name}
                      </Typography>
                      <Typography color="text.secondary">
                        {p.description}
                      </Typography>
                      <small>
                        {p.stock ? `${p.stock} in stock` : "Sold out"}
                        <span
                          role="status"
                          aria-atomic="true"
                          className={s.inCart}
                        >
                          {cart[p.sku] > 0 ? `✓ ${cart[p.sku]} in cart` : ""}
                        </span>
                      </small>
                      <div className={s.buy}>
                        <strong>{money(p.priceCents)}</strong>
                        <Button
                          variant="outlined"
                          disabled={(cart[p.sku] ?? 0) >= Math.min(99, p.stock)}
                          onClick={() => quantity(p, (cart[p.sku] ?? 0) + 1)}
                        >
                          {p.stock ? "Add to cart" : "Sold out"}
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
            {itemCount > 0 && (
              <div className={s.cartDock}>
                <span>
                  {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
                  <strong>{money(total)}</strong>
                </span>
                <a href="#shop-cart">View cart ↓</a>
              </div>
            )}
          </section>
        )}
        {products && (
          <aside
            id="shop-cart"
            tabIndex={-1}
            aria-label="Shopping cart"
            className={`${s.panel} ${s.cart}`}
          >
            <Stack spacing={2}>
              <Typography component="h2" variant="h5">
                {review ? "Order summary" : "Your cart"}
              </Typography>
              {!rows.length && (
                <p>Your cart is empty. Add a product to start.</p>
              )}
              {rows.map((p) => (
                <Stack
                  key={p.sku}
                  direction="row"
                  sx={{ alignItems: "center", flexWrap: "wrap", gap: 1 }}
                >
                  <strong>{p.name}</strong>
                  <span>
                    {cart[p.sku]} × {money(p.priceCents)}
                  </span>
                  {!review && (
                    <>
                      <Button
                        aria-label={`Decrease ${p.name} quantity`}
                        onClick={() => quantity(p, cart[p.sku] - 1)}
                      >
                        −
                      </Button>
                      <Button
                        disabled={cart[p.sku] >= Math.min(99, p.stock)}
                        aria-label={`Increase ${p.name} quantity`}
                        onClick={() => quantity(p, cart[p.sku] + 1)}
                      >
                        +
                      </Button>
                      <Button onClick={() => quantity(p, 0)}>Remove</Button>
                    </>
                  )}
                  {cart[p.sku] > p.stock && (
                    <span>Only {p.stock} available. Update your cart.</span>
                  )}
                </Stack>
              ))}
              <div className={s.total}>
                <span>Order total</span>
                <strong>{money(total)}</strong>
              </div>
              {!review ? (
                <Button
                  variant="contained"
                  sx={{ alignSelf: "flex-start" }}
                  disabled={!ready}
                  onClick={() => setReview(true)}
                >
                  Continue to checkout
                </Button>
              ) : (
                <Button
                  sx={{ alignSelf: "flex-start" }}
                  disabled={busy}
                  onClick={() => setReview(false)}
                >
                  Edit cart
                </Button>
              )}
            </Stack>
          </aside>
        )}
        {review && (
          <section className={`${s.panel} ${s.form}`}>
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
                {busy ? "Placing order…" : "Place order"}
              </Button>
            </Stack>
          </section>
        )}
      </div>
    </Stack>
  );
}
