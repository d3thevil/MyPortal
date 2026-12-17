import mongoose from "mongoose";
import { getMongoUri } from "../config/env.js";
import { Product } from "../models/Shop.js";

const products = [
  {
    sku: "iphone",
    name: "iPhone",
    category: "Phones",
    description: "A pocket-sized upgrade for calls, photos and everyday apps.",
    priceCents: 69900,
    stock: 8,
  },
  {
    sku: "smart-tv",
    name: "55-inch Smart TV",
    category: "Home theater",
    description: "A big screen for movie nights and weekend games.",
    priceCents: 44900,
    stock: 3,
  },
  {
    sku: "headphones",
    name: "Wireless headphones",
    category: "Audio",
    description: "Over-ear headphones for your desk or commute.",
    priceCents: 8900,
    stock: 12,
  },
  {
    sku: "speaker",
    name: "Compact speaker",
    category: "Audio",
    description: "A small wireless speaker for your workspace.",
    priceCents: 4900,
    stock: 0,
  },
];
try {
  await mongoose.connect(getMongoUri());
  await Product.init();
  const result = await Product.bulkWrite(
    products.map((product) => ({
      updateOne: {
        filter: { sku: product.sku },
        update: { $setOnInsert: product },
        upsert: true,
      },
    })),
  );
  console.log(
    `Added ${result.upsertedCount} demo products. Existing inventory was not changed.`,
  );
} finally {
  await mongoose.disconnect();
}
