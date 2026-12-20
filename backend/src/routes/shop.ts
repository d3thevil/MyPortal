import { Router, json, type RequestHandler } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAuth, protectAuthWrites } from "../middleware/auth.js";
import { ApiError } from "../middleware/errors.js";
import { Product, Order } from "../models/Shop.js";
import { parseCheckout, placeOrder, recentOrders } from "../services/shop.js";

export function createShopRouter(sessions: RequestHandler, origin: string) {
  const router = Router();
  router.use(protectAuthWrites(origin), sessions, requireAuth);
  router.get("/products", async (_req, res) => {
    const products = await Product.find()
      .sort({ sku: 1 })
      .select("sku name description category priceCents stock -_id")
      .lean();
    res.json({ success: true, data: { products } });
  });
  router.post(
    "/orders",
    rateLimit({
      windowMs: 60000,
      limit: 15,
      keyGenerator: (req) => req.session.userId!,
      handler: (_req, _res, next) =>
        next(
          new ApiError(
            429,
            "RATE_LIMITED",
            "Please wait before trying checkout again.",
          ),
        ),
    }),
    json({ limit: "12kb", inflate: false }),
    async (req, res) => {
      const id = await placeOrder(req.session.userId!, parseCheckout(req.body));
      res.status(201).json({ success: true, data: { id } });
    },
  );
  router.get("/orders", async (req, res) => {
    const orders = await recentOrders(req.session.userId!);
    res
      .set("Cache-Control", "private, no-store")
      .json({ success: true, data: { orders } });
  });
  router.get("/orders/:id", async (req, res) => {
    const id = req.params.id;
    if (!/^[a-f0-9]{24}$/i.test(id))
      throw new ApiError(404, "NOT_FOUND", "Order not found.");
    const order = await Order.findOne({ _id: id, userId: req.session.userId })
      .select("items totalCents payment createdAt address")
      .lean();
    if (!order) throw new ApiError(404, "NOT_FOUND", "Order not found.");
    res.json({ success: true, data: { order } });
  });
  return router;
}
