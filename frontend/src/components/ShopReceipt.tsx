"use client";
import { useState, useEffect } from "react";
import { Alert, Card, Stack, Typography } from "@mui/material";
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
        <Card sx={{ p: 3 }}>
          <Stack spacing={2}>
            <Typography component="h1" variant="h4">
              Demo order placed
            </Typography>
            <Alert severity="success">
              Your order is recorded. This is a simulation: nothing will ship
              and no money is due.
            </Alert>
            <p>Order reference: {data._id}</p>
            <ul>
              {data.items.map((i) => (
                <li key={i.sku}>
                  {i.name} × {i.quantity} · {money(i.unitCents * i.quantity)}
                </li>
              ))}
            </ul>
            <strong>
              Demo total: {money(data.totalCents)} · Cash on delivery
            </strong>
            <p>
              Demo delivery details: {Object.values(data.address).join(", ")}
            </p>
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
