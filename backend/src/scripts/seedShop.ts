import mongoose from "mongoose";
import { getMongoUri } from "../config/env.js";
import { Product } from "../models/Shop.js";

const products = [
  {
    sku: "iphone",
    priceCents: 69900,
    stock: 8,
  },
  {
    sku: "smart-tv",
    priceCents: 44900,
    stock: 3,
  },
  {
    sku: "headphones",
    priceCents: 8900,
    stock: 12,
  },
  {
    sku: "speaker",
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
