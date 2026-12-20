import { createHash } from "node:crypto";
import mongoose from "mongoose";
import { Order, Product } from "../models/Shop.js";
import { ApiError } from "../middleware/errors.js";
import { readBody } from "../controllers/auth.js";

export function parseCheckout(input: unknown) {
  const { key, items, address, payment } = readBody(input, [
    "key",
    "items",
    "address",
    "payment",
  ]);
  const invalid = () =>
    new ApiError(
      400,
      "INVALID_CHECKOUT",
      "Check your cart, address and cash-on-delivery selection.",
    );
  if (
    typeof key !== "string" ||
    !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(key) ||
    payment !== "COD" ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 20
  )
    throw invalid();
  const seen = new Set<string>();
  const lines = items
    .map((item) => {
      const { sku, quantity } = readBody(item, ["sku", "quantity"]);
      if (
        typeof sku !== "string" ||
        !/^[a-z0-9-]{1,48}$/.test(sku) ||
        seen.has(sku) ||
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 99
      )
        throw invalid();
      seen.add(sku);
      return { sku, quantity };
    })
    .sort((a, b) => a.sku.localeCompare(b.sku));
  const fields = [
    "recipient",
    "street",
    "city",
    "postalCode",
    "country",
  ] as const;
  const body = readBody(address, fields);
  const shipping = {} as Record<(typeof fields)[number], string>;
  for (const field of fields) {
    const v = body[field];
    if (
      typeof v !== "string" ||
      !v.trim() ||
      v.trim().length > (field === "postalCode" ? 20 : 160)
    )
      throw invalid();
    shipping[field] = v.trim();
  }
  return { key, items: lines, address: shipping, payment: "COD" as const };
}

export function recentOrders(userId: string) {
  return Order.find({ userId })
    .select("createdAt totalCents items.name items.quantity")
    .sort({ createdAt: -1, _id: -1 })
    .limit(5)
    .lean();
}

export async function placeOrder(
  userId: string,
  input: ReturnType<typeof parseCheckout>,
) {
  const { key, ...details } = input;
  const fingerprint = createHash("sha256")
    .update(JSON.stringify(details))
    .digest("hex");
  const replay = (order: {
    _id: mongoose.Types.ObjectId;
    fingerprint: string;
  }) => {
    if (order.fingerprint !== fingerprint)
      throw new ApiError(
        409,
        "CHECKOUT_CHANGED",
        "This checkout already completed with different details.",
      );
    return order._id.toString();
  };
  try {
    return await mongoose.connection.transaction(async (session) => {
      const existing = await Order.findOne({ userId, key }).session(session);
      if (existing) return replay(existing);
      const lines = [];
      let totalCents = 0;
      for (const { sku, quantity } of details.items) {
        const product = await Product.findOneAndUpdate(
          { sku, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { session, returnDocument: "after" },
        );
        if (!product)
          throw new ApiError(
            409,
            "OUT_OF_STOCK",
            `Not enough stock for ${sku}. Review your cart and try again.`,
          );
        lines.push({
          sku,
          name: product.name,
          unitCents: product.priceCents,
          quantity,
        });
        totalCents += product.priceCents * quantity;
      }
      const order = new Order({
        userId,
        key,
        fingerprint,
        items: lines,
        totalCents,
        address: details.address,
        payment: "COD",
      });
      await order.save({ session });
      return order._id.toString();
    });
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === 11000) {
      const existing = await Order.findOne({ userId, key });
      if (existing) return replay(existing);
    }
    if (e && typeof e === "object" && "code" in e && e.code === 20)
      throw new ApiError(
        503,
        "SHOP_UNAVAILABLE",
        "Checkout needs a transaction-capable database. No order was placed.",
      );
    throw e;
  }
}
