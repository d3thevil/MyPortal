"use client";
import { useEffect, useState } from "react";
import { Alert, Button, Typography } from "@mui/material";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import { authError } from "@/services/auth";
import { money, recentOrders, type OrderSummary } from "@/services/shop";
import { PortalLink } from "./PortalLink";
import s from "./MyOrders.module.css";
import workspace from "./Workspace.module.css";

export function MyOrders({ names }: { names: Record<string, string> }) {
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    recentOrders(c.signal)
      .then((list) => {
        if (!c.signal.aborted) setOrders(list);
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(authError(e));
      });
    return () => c.abort();
  }, [attempt]);
  return (
    <section
      id="my-orders"
      aria-labelledby="my-orders-title"
      className={`${workspace.panel} ${s.panel}`}
    >
      <header className={s.heading}>
        <div>
          <Typography component="h2" variant="h6" id="my-orders-title">
            <ReceiptLongOutlined />
            My orders
          </Typography>
          <p>Your five most recent shop receipts.</p>
        </div>
      </header>
      {error ? (
        <Alert
          severity="warning"
          action={
            <Button
              onClick={() => {
                setError("");
                retry((n) => n + 1);
              }}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      ) : orders === null ? (
        <p role="status">Loading orders…</p>
      ) : !orders.length ? (
        <div>
          <p>No orders yet. After checkout, your receipt will appear here.</p>
          <Button component={PortalLink} href="/shop" variant="outlined">
            Browse the shop
          </Button>
        </div>
      ) : (
        <ol className={s.list}>
          {orders.map((order, index) => (
            <li key={order._id}>
              <div>
                <small>
                  {index === 0 ? "Latest order" : "Order"} ·{" "}
                  <time dateTime={order.createdAt}>
                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                      dateStyle: "medium",
                    })}
                  </time>
                </small>
                <p>
                  {order.items
                    .map(
                      (item) =>
                        `${item.quantity} × ${item.name ?? names[item.sku] ?? item.sku}`,
                    )
                    .join(" · ")}
                </p>
              </div>
              <div className={s.actions}>
                <strong>{money(order.totalCents)}</strong>
                <Button
                  component={PortalLink}
                  href={`/shop/orders/${order._id}`}
                  aria-label={`View receipt for order ${order._id}`}
                >
                  View receipt →
                </Button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
