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
import Phone from "@mui/icons-material/SmartphoneOutlined";
import Tv from "@mui/icons-material/TvOutlined";
import Audio from "@mui/icons-material/HeadphonesOutlined";
import Bag from "@mui/icons-material/ShoppingBagOutlined";
import { WorkspaceBanner } from "./WorkspaceBanner";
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
  recipient: "Demo Shopper",
  street: "123 Example Lane",
  city: "Sample City",
  postalCode: "00000",
  country: "Demo Country",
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
      <WorkspaceBanner
        label="Shop"
        title="The electronics shop"
        visual={<Bag />}
      >
        <p>
          Interview demo · Browse the catalog and try a cash-on-delivery
          checkout. Nothing ships and no money is collected.
        </p>
      </WorkspaceBanner>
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
      {products && !review && (
        <>
          <Typography component="h2" variant="h5">
            Product catalog
          </Typography>
          {!products.length && (
            <Alert severity="info">
              The demo catalog is empty. No products are available yet.
            </Alert>
          )}
          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit,minmax(min(100%,230px),1fr))",
              gap: 16,
            }}
          >
            {products.map((p) => {
              const Icon =
                p.category === "Phones"
                  ? Phone
                  : p.category === "Home theater"
                    ? Tv
                    : Audio;
              return (
                <Card
                  key={p.sku}
                  sx={{
                    p: 2.5,
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                  }}
                >
                  <Icon color="primary" fontSize="large" />
                  <small>{p.category}</small>
                  <Typography variant="h6" component="h3">
                    {p.name}
                  </Typography>
                  <Typography color="text.secondary">
                    {p.description}
                  </Typography>
                  <strong>{money(p.priceCents)}</strong>
                  <small>{p.stock ? `${p.stock} in stock` : "Sold out"}</small>
                  <Button
                    sx={{ mt: "auto" }}
                    variant="outlined"
                    disabled={(cart[p.sku] ?? 0) >= Math.min(99, p.stock)}
                    onClick={() => quantity(p, (cart[p.sku] ?? 0) + 1)}
                  >
                    Add to cart
                  </Button>
                </Card>
              );
            })}
          </div>
        </>
      )}
      {products && (
        <Card sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography component="h2" variant="h5">
              {review ? "Order summary" : "Your cart"}
            </Typography>
            {!rows.length && <p>Your cart is empty. Add a product to start.</p>}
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
            <strong>Demo total: {money(total)}</strong>
            {!review ? (
              <Button
                variant="contained"
                disabled={!ready}
                onClick={() => setReview(true)}
              >
                Continue to checkout
              </Button>
            ) : (
              <Button disabled={busy} onClick={() => setReview(false)}>
                Edit cart
              </Button>
            )}
          </Stack>
        </Card>
      )}
      {review && (
        <Card sx={{ p: 3 }}>
          <Stack component="form" spacing={2} onSubmit={submit}>
            <Typography component="h2" variant="h5">
              Demo checkout
            </Typography>
            <Alert severity="info">
              Use fictional details. No delivery or payment will take place.
            </Alert>
            <Button
              disabled={busy}
              onClick={() => {
                setAddress(example);
                attempt.current = "";
              }}
            >
              Use sample address
            </Button>
            {(Object.keys(labels) as (keyof Address)[]).map((field) => (
              <TextField
                key={field}
                label={labels[field]}
                value={address[field]}
                required
                disabled={busy}
                slotProps={{
                  htmlInput: { maxLength: field === "postalCode" ? 20 : 160 },
                }}
                onChange={(e) => {
                  attempt.current = "";
                  setAddress({ ...address, [field]: e.target.value });
                }}
              />
            ))}
            <strong>Payment: Cash on delivery (simulated)</strong>
            <Button type="submit" disabled={busy || !ready} variant="contained">
              {busy ? "Placing demo order…" : "Place demo order"}
            </Button>
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
