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
import ShoppingBagOutlined from "@mui/icons-material/ShoppingBagOutlined";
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
    [step, setStep] = useState<"browse" | "cart" | "checkout">("browse"),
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
      <header className={`${s.mast} ${s.storeHeader}`}>
        <div>
          <small>
            MYPORTAL / ELECTRONICS · STEP {review ? 3 : step === "cart" ? 2 : 1}{" "}
            OF 3
          </small>
          <h1 tabIndex={-1} ref={title}>
            {step === "browse"
              ? "Electronics shop"
              : review
                ? "Checkout"
                : "Your cart"}
          </h1>
          <p>
            {step === "browse"
              ? "Phones, home theater and audio, all in one place."
              : review
                ? "Check your items and enter an address to finish."
                : "Adjust quantities before continuing to checkout."}
          </p>
        </div>
        {step === "browse" ? (
          <Button
            variant="contained"
            startIcon={<ShoppingBagOutlined />}
            onClick={() => navigate("cart")}
          >
            Cart ({itemCount})
          </Button>
        ) : (
          <Button
            variant="outlined"
            disabled={busy}
            onClick={() => navigate(review ? "cart" : "browse")}
          >
            {review ? "← Edit cart" : "← Continue shopping"}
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
          <section>
            <div className={s.tools}>
              <div>
                <small>SHOP BY CATEGORY</small>
                <h2>Explore the collection</h2>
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
                          variant="contained"
                          disabled={(cart[p.sku] ?? 0) >= Math.min(99, p.stock)}
                          onClick={() => quantity(p, (cart[p.sku] ?? 0) + 1)}
                        >
                          {p.stock
                            ? cart[p.sku]
                              ? "Add another"
                              : "Add to cart"
                            : "Sold out"}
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
                <Button variant="contained" onClick={() => navigate("cart")}>
                  View cart →
                </Button>
              </div>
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
                {review
                  ? "Order summary"
                  : `Shopping bag · ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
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
                    <ShopProductImage sku={p.sku} name={p.name} />
                  </div>
                  <div className={s.itemName}>
                    <strong>{p.name}</strong>
                    <span>
                      {cart[p.sku]} × {money(p.priceCents)}
                    </span>
                  </div>
                  <strong>{money(p.priceCents * cart[p.sku])}</strong>
                  {!review && (
                    <div className={s.bagActions}>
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
                    </div>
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
                  onClick={() => navigate("checkout")}
                >
                  Continue to checkout
                </Button>
              ) : (
                <Button
                  sx={{ alignSelf: "flex-start" }}
                  disabled={busy}
                  onClick={() => navigate("cart")}
                >
                  Edit cart
                </Button>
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
