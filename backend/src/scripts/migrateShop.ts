import mongoose from "mongoose";
import { getMongoUri } from "../config/env.js";
import { Product } from "../models/Shop.js";

const filter = {
  $or: ["name", "description", "category"].map((key) => ({
    [key]: { $exists: true },
  })),
};
try {
  await mongoose.connect(getMongoUri(), {
    autoCreate: false,
    autoIndex: false,
    serverSelectionTimeoutMS: 8000,
  });
  const collection = Product.collection;
  const count = await collection.countDocuments(filter);
  console.log(`${count} products with legacy catalog fields.`);
  // Use the raw collection because the removed fields are no longer in the schema.
  if (process.argv.includes("--apply")) {
    const result = await collection.updateMany(filter, {
      $unset: { name: "", description: "", category: "" },
    });
    console.log(`Cleaned ${result.modifiedCount} products.`);
    if (await collection.countDocuments(filter))
      throw new Error("Incomplete cleanup");
  } else {
    console.log("Dry run only. After deploying both services, use --apply.");
  }
} finally {
  await mongoose.disconnect();
}
