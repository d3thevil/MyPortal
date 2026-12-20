"use client";
import { useState, useEffect } from "react";
import { Alert, Stack, Typography } from "@mui/material";
import s from "./Storefront.module.css";
import { PortalLink } from "./PortalLink";
import { receipt, money, type Receipt } from "@/services/shop";
import { authError } from "@/services/auth";
export function ShopReceipt({ id }: { id: string }) {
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
  return (
    <Stack spacing={2}>
      <PortalLink href="/shop">← Back to shop</PortalLink>
      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : !data ? (
        <p role="status">Loading order…</p>
      ) : (
        <section className={s.receipt}>
          <Stack spacing={2}>
            <small className={s.category}>RECEIPT</small>
            <Typography component="h1" variant="h1">
              Order placed
            </Typography>
            <Alert severity="success">
              Your order has been recorded. No shipment or payment is scheduled.
            </Alert>
            <small className={s.category}>Order reference · {data._id}</small>
            <ul>
              {data.items.map((i) => (
                <li key={i.sku} className={s.line}>
                  <span>
                    {i.name} × {i.quantity}
                  </span>
                  <strong>{money(i.unitCents * i.quantity)}</strong>
                </li>
              ))}
            </ul>
            <strong>
              Order total: {money(data.totalCents)} · Cash on delivery
            </strong>
            <address>
              Delivery address: {Object.values(data.address).join(", ")}
            </address>
            <PortalLink href="/profile#my-orders">View my orders →</PortalLink>
          </Stack>
        </section>
      )}
    </Stack>
  );
}
