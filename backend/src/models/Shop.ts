import { model, Schema } from "mongoose";

export const Product = model(
  "ShopProduct",
  new Schema({
    sku: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    priceCents: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },
  }),
);

const orderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, required: true },
    key: { type: String, required: true },
    fingerprint: { type: String, required: true },
    items: {
      type: [
        new Schema(
          { sku: String, name: String, unitCents: Number, quantity: Number },
          { _id: false },
        ),
      ],
      required: true,
    },
    totalCents: { type: Number, required: true },
    payment: { type: String, enum: ["COD"], required: true },
    address: {
      recipient: String,
      street: String,
      city: String,
      postalCode: String,
      country: String,
    },
  },
  { timestamps: true },
);
orderSchema.index({ userId: 1, key: 1 }, { unique: true });
orderSchema.index({ userId: 1, createdAt: -1, _id: -1 });
export const Order = model("ShopOrder", orderSchema);
