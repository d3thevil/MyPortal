"use client";
import { useState, useEffect } from "react";
import { Alert, Button, Stack, Typography } from "@mui/material";
import CheckRounded from "@mui/icons-material/CheckRounded";
import { ShopProductImage } from "./ShopProductImage";
import s from "./ShopReceipt.module.css";
import { PortalLink } from "./PortalLink";
import { receipt, money, type Receipt } from "@/services/shop";
import { authError } from "@/services/auth";
export function ShopReceipt({
  id,
  catalog,
}: {
  id: string;
  catalog: Record<string, { name: string; image: string }>;
}) {
  const [data, setData] = useState<Receipt | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    const c = new AbortController();
    receipt(id, c.signal)
      .then((order) => {
        if (!c.signal.aborted) setData(order);
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(authError(e));
      });
    return () => c.abort();
  }, [id]);
  if (!data || error)
    return (
      <Stack spacing={2}>
        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <p role="status">Loading order…</p>
        )}
        <PortalLink href="/shop">← Back to shop</PortalLink>
      </Stack>
    );
  const { items, address } = data;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <div className={s.page}>
      <header className={s.hero}>
        <div>
          <span className={s.eyebrow}>ORDER RECEIPT</span>
          <Typography component="h1" variant="h1">
            Order placed
          </Typography>
        </div>
        <div className={s.stage} aria-hidden="true">
          <div className={s.paper}>
            <span className={s.seal}>
              <CheckRounded />
            </span>
            <i />
            <i />
            <i />
          </div>
        </div>
        <p>Your demo order is recorded. No shipment or payment is scheduled.</p>
        <nav className={s.actions} aria-label="Order actions">
          <Button
            variant="contained"
            component={PortalLink}
            href="/profile#my-orders"
          >
            View my orders
          </Button>
          <Button variant="outlined" component={PortalLink} href="/shop">
            Continue shopping
          </Button>
        </nav>
      </header>
      <div className={s.layout}>
        <section className={s.panel}>
          <div className={s.row}>
            <Typography component="h2" variant="h5">
              Order summary
            </Typography>
            <span className={s.count}>
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
          <ul className={s.items}>
            {items.map((i) => (
              <li key={i.sku}>
                <div className={s.thumb} aria-hidden="true">
                  <ShopProductImage
                    name={i.name ?? catalog[i.sku]?.name ?? i.sku}
                    src={catalog[i.sku]?.image}
                  />
                </div>
                <div>
                  <strong>{i.name ?? catalog[i.sku]?.name ?? i.sku}</strong>
                  <small>
                    {i.quantity} × {money(i.unitCents)}
                  </small>
                </div>
                <b>{money(i.unitCents * i.quantity)}</b>
              </li>
            ))}
          </ul>
          <div className={`${s.row} ${s.total}`}>
            <span>Order total</span>
            <strong>{money(data.totalCents)}</strong>
          </div>
        </section>
        <section className={s.panel}>
          <Typography component="h2" variant="h5">
            Order details
          </Typography>
          <dl className={s.details}>
            <dt>Order reference</dt>
            <dd>{data._id}</dd>
            <dt>Placed on</dt>
            <dd>
              <time dateTime={data.createdAt}>
                {new Date(data.createdAt).toLocaleDateString(undefined, {
                  dateStyle: "long",
                })}
              </time>
            </dd>
            <dt>Payment method</dt>
            <dd>Cash on delivery · Demo</dd>
            <dt>Delivery address</dt>
            <dd>
              {address.recipient}
              <br />
              {address.street}
              <br />
              {address.city}, {address.postalCode}
              <br />
              {address.country}
            </dd>
          </dl>
        </section>
      </div>
    </div>
  );
}
