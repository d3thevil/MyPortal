import { api } from "./auth";
export interface Product {
  sku: string;
  name: string;
  category: string;
  description: string;
  priceCents: number;
  stock: number;
}
export interface Address {
  recipient: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
}
export interface Receipt {
  _id: string;
  createdAt: string;
  totalCents: number;
  payment: "COD";
  address: Address;
  items: { sku: string; name: string; unitCents: number; quantity: number }[];
}
export const money = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    cents / 100,
  );
export async function catalog(signal?: AbortSignal) {
  return (
    await api.get<{ data: { products: Product[] } }>("/shop/products", {
      signal,
    })
  ).data.data.products;
}
export async function checkout(input: {
  key: string;
  items: { sku: string; quantity: number }[];
  address: Address;
  payment: "COD";
}) {
  return (await api.post<{ data: { id: string } }>("/shop/orders", input)).data
    .data.id;
}
export async function receipt(id: string, signal: AbortSignal) {
  return (
    await api.get<{ data: { order: Receipt } }>(
      `/shop/orders/${encodeURIComponent(id)}`,
      { signal },
    )
  ).data.data.order;
}
export type OrderSummary = Pick<Receipt, "_id" | "createdAt" | "totalCents"> & {
  items: Pick<Receipt["items"][number], "name" | "quantity">[];
};
export async function recentOrders(signal: AbortSignal) {
  return (
    await api.get<{ data: { orders: OrderSummary[] } }>("/shop/orders", {
      signal,
    })
  ).data.data.orders;
}
