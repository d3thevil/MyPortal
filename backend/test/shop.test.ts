import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import {
  parseCheckout,
  placeOrder,
  recentOrders,
} from "../src/services/shop.js";
import { Order, Product } from "../src/models/Shop.js";

test("inventory requires no catalog content and drops legacy product fields", async () => {
  const inventory = { sku: "phone", priceCents: 100, stock: 0 };
  const product = new Product({
    ...inventory,
    name: "old",
    category: "old",
    description: "old",
  });
  await product.validate();
  const data = product.toObject();
  assert.deepEqual(data, { ...inventory, _id: product._id });
});

const input = () => ({
  key: randomUUID(),
  items: [{ sku: "phone", quantity: 1 }],
  address: {
    recipient: "Demo",
    street: "1 Example St",
    city: "Sample",
    postalCode: "00000",
    country: "Demo",
  },
  payment: "COD",
});
test("checkout accepts COD and a fictional address; rejects invalid or client-priced carts", () => {
  assert.equal(parseCheckout(input()).payment, "COD");
  for (const overrides of [
    { payment: "card" },
    { totalCents: 1 },
    { items: [] },
    { items: [{ sku: "phone", quantity: 0 }] },
    { items: [{ sku: "phone", quantity: 1, priceCents: 1 }] },
    {
      items: [
        { sku: "phone", quantity: 1 },
        { sku: "phone", quantity: 1 },
      ],
    },
    { address: { city: "" } },
    { key: "invalid" },
  ])
    assert.throws(() => parseCheckout({ ...input(), ...overrides }));
});
test("profile summaries filter by account and request only the five newest receipt summaries", () => {
  const user = new mongoose.Types.ObjectId().toString();
  const query = recentOrders(user);
  assert.deepEqual(query.getFilter(), { userId: user });
  assert.deepEqual(query.getOptions().sort, { createdAt: -1, _id: -1 });
  assert.equal(query.getOptions().limit, 5);
  assert.deepEqual(query.projection(), {
    createdAt: 1,
    totalCents: 1,
    "items.sku": 1,
    "items.name": 1,
    "items.quantity": 1,
  });
});
test(
  "transactions: last unit, replay and multi-product rollback",
  { skip: !process.env.SHOP_TEST_URI },
  async () => {
    const dbName = `shop_test_${randomUUID().replaceAll("-", "")}`;
    await mongoose.connect(process.env.SHOP_TEST_URI!, {
      dbName,
      serverSelectionTimeoutMS: 5000,
    });
    try {
      await Promise.all([Order.init(), Product.init()]);
      const user = new mongoose.Types.ObjectId().toString();
      await Product.create({
        sku: "phone",
        priceCents: 100,
        stock: 1,
      });
      const inputs = [parseCheckout(input()), parseCheckout(input())];
      const results = await Promise.allSettled(
        inputs.map((i) => placeOrder(user, i)),
      );
      const win = results.findIndex((r) => r.status === "fulfilled");
      assert.notEqual(win, -1);
      assert.equal(
        results.filter(
          (r) => r.status === "rejected" && r.reason.code === "OUT_OF_STOCK",
        ).length,
        1,
      );
      const id = await placeOrder(user, inputs[win]);
      assert.equal(id, (results[win] as PromiseFulfilledResult<string>).value);
      const [summary] = await recentOrders(user);
      assert.equal(String(summary._id), id);
      assert.equal(summary.totalCents, 100);
      assert.deepEqual(summary.items, [{ sku: "phone", quantity: 1 }]);
      assert.equal("address" in summary, false);
      assert.deepEqual(
        await recentOrders(new mongoose.Types.ObjectId().toString()),
        [],
      );
      assert.equal(await Order.countDocuments(), 1);
      assert.equal((await Product.findOne({ sku: "phone" }))?.stock, 0);
      await Product.updateOne({ sku: "phone" }, { $set: { stock: 1 } });
      await assert.rejects(
        placeOrder(
          user,
          parseCheckout({
            ...input(),
            items: [
              { sku: "phone", quantity: 1 },
              { sku: "zzz", quantity: 1 },
            ],
          }),
        ),
        { code: "OUT_OF_STOCK" },
      );
      assert.equal((await Product.findOne({ sku: "phone" }))?.stock, 1);
      assert.equal(await Order.countDocuments(), 1);
    } finally {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
  },
);
