import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = Router();

// Is file ke saare routes: pehle login, phir admin check
router.use(protect, adminOnly);

const STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"];

// GET /api/admin/orders?status=placed
router.get("/orders", async (req, res) => {
  const { status } = req.query;
  const filter = {};

  if (typeof status === "string" && STATUSES.includes(status)) {
    filter.orderStatus = status;
  }

  try {
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "name email");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Orders load nahi ho paye" });
  }
});

// PATCH /api/admin/orders/:id/status
router.patch("/orders/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: "Galat order id" });
  }
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: "Galat status" });
  }

  try {
    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Order nahi mila" });
    }

    if (order.orderStatus === "payment_pending") {
      return res.status(400).json({ message: "Payment abhi pending hai" });
    }

    if (["delivered", "cancelled"].includes(order.orderStatus)) {
      return res
        .status(400)
        .json({ message: "Ye order ab badla nahi ja sakta" });
    }

    order.orderStatus = status;

    // COD me paisa delivery par milta hai
    if (status === "delivered" && order.paymentMethod === "cod") {
      order.paymentStatus = "paid";
    }

    await order.save();
    await order.populate("user", "name email");
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Status update nahi ho paya" });
  }
});

export default router;
