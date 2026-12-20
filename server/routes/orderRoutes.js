import { Router } from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect } from "../middleware/auth.js";
import { SHIPPING } from "../config.js";

const router = Router();

// Is file ke saare routes ke liye login zaroori hai
router.use(protect);

const text = (v) => (typeof v === "string" ? v.trim() : "");

const makeOrderNumber = () =>
  "RC" +
  Date.now().toString(36).toUpperCase() +
  Math.random().toString(36).slice(2, 5).toUpperCase();

// POST /api/orders  -> naya order
router.post("/", async (req, res) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  if (paymentMethod !== "cod") {
    return res
      .status(400)
      .json({ message: "Abhi sirf Cash on Delivery available hai" });
  }

  if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
    return res
      .status(400)
      .json({ message: "Cart khaali hai ya bahut bada hai" });
  }

  const a = shippingAddress || {};
  const address = {
    name: text(a.name),
    phone: text(a.phone),
    address: text(a.address),
    city: text(a.city),
    state: text(a.state),
    pincode: text(a.pincode),
  };

  if (address.name.length < 2) {
    return res.status(400).json({ message: "Naam daalo" });
  }
  if (!/^[6-9]\d{9}$/.test(address.phone)) {
    return res
      .status(400)
      .json({ message: "10 digit ka valid mobile number daalo" });
  }
  if (address.address.length < 6) {
    return res.status(400).json({ message: "Poora address daalo" });
  }
  if (!address.city || !address.state) {
    return res.status(400).json({ message: "City aur state daalo" });
  }
  if (!/^\d{6}$/.test(address.pincode)) {
    return res.status(400).json({ message: "6 digit ka pincode daalo" });
  }

  for (const i of items) {
    const valid =
      typeof i?.productId === "string" &&
      mongoose.isObjectIdOrHexString(i.productId) &&
      typeof i.size === "string" &&
      Number.isInteger(i.qty) &&
      i.qty >= 1 &&
      i.qty <= 10;
    if (!valid) {
      return res.status(400).json({ message: "Cart me galat item hai" });
    }
  }

  try {
    const ids = [...new Set(items.map((i) => i.productId))];
    const products = await Product.find({ _id: { $in: ids } });
    const byId = new Map(products.map((p) => [p._id.toString(), p]));

    const orderItems = [];
    for (const i of items) {
      const p = byId.get(i.productId);
      if (!p) {
        return res
          .status(400)
          .json({ message: "Ek product ab available nahi hai" });
      }
      if (!p.sizes.includes(i.size)) {
        return res
          .status(400)
          .json({ message: `${p.name} me ${i.size} size available nahi hai` });
      }
      orderItems.push({
        product: p._id,
        name: p.name,
        image: p.image,
        price: p.price,
        size: i.size,
        qty: i.qty,
      });
    }

    const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shippingFee = subtotal >= SHIPPING.freeAbove ? 0 : SHIPPING.fee;
    const codFee = SHIPPING.codFee;
    const total = subtotal + shippingFee + codFee;

    const order = await Order.create({
      orderNumber: makeOrderNumber(),
      user: req.user._id,
      items: orderItems,
      shippingAddress: address,
      paymentMethod: "cod",
      subtotal,
      shippingFee,
      codFee,
      total,
    });

    res.status(201).json(order);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Order place nahi ho paya" });
  }
});

// GET /api/orders/mine  -> mere saare orders
router.get("/mine", async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Orders load nahi ho paye" });
  }
});

// GET /api/orders/:id  -> ek order (sirf apna, ya admin)
router.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: "Galat order id" });
  }

  try {
    const order = await Order.findById(id);
    const isOwner = order && order.user.toString() === req.user._id.toString();

    if (!order || (!isOwner && req.user.role !== "admin")) {
      return res.status(404).json({ message: "Order nahi mila" });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Order load nahi ho paya" });
  }
});

// PATCH /api/orders/:id/cancel  -> customer apna order cancel kare
router.patch("/:id/cancel", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ message: "Galat order id" });
  }

  try {
    const order = await Order.findById(id);

    if (!order || order.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: "Order nahi mila" });
    }

    if (order.orderStatus !== "placed") {
      return res.status(400).json({
        message: "Ye order ab cancel nahi ho sakta. Humse contact karo.",
      });
    }

    order.orderStatus = "cancelled";
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Order cancel nahi ho paya" });
  }
});

export default router;
