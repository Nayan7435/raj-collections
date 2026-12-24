import { Router } from "express";
import crypto from "node:crypto";
import Order from "../models/Order.js";

const router = Router();

function validSignature(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret || typeof signature !== "string") return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// POST /api/webhooks/razorpay  (body raw hai, server.js me express.raw laga hai)
router.post("/", async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];

  if (!Buffer.isBuffer(req.body) || !validSignature(req.body, signature)) {
    const s = process.env.RAZORPAY_WEBHOOK_SECRET || "";
    console.log("Signature check fail:", {
      bodyIsBuffer: Buffer.isBuffer(req.body),
      hasSignatureHeader: typeof signature === "string",
      secretLength: s.length,
      secretTrimmedLength: s.trim().length,
    });
    return res.status(400).json({ message: "Invalid signature" });
  }

  let event;
  try {
    event = JSON.parse(req.body.toString("utf8"));
  } catch {
    return res.status(400).json({ message: "Galat JSON" });
  }

  // Sirf payment poori hone ke events chahiye, baaki par 200 (retry na ho)
  if (event.event !== "order.paid" && event.event !== "payment.captured") {
    return res.json({ ok: true, ignored: true });
  }

  const payment = event.payload?.payment?.entity;
  const razorpayOrderId = event.payload?.order?.entity?.id || payment?.order_id;
  const razorpayPaymentId = payment?.id;

  if (!razorpayOrderId) {
    return res.json({ ok: true, ignored: true });
  }

  try {
    const order = await Order.findOne({ razorpayOrderId });

    // Ye order is database ka nahi hai (jaise localhost ki test payment): 200, retry ki zarurat nahi
    if (!order) {
      console.log(
        "Webhook: ye order is database me nahi hai, ignore kiya:",
        razorpayOrderId,
      );
      return res.json({ ok: true, ignored: true });
    }

    // Pehle se paid hai (verify call ne kar diya tha) to kuch nahi karna
    if (order.paymentStatus === "paid") {
      return res.json({ ok: true });
    }

    order.paymentStatus = "paid";
    order.razorpayPaymentId = razorpayPaymentId || order.razorpayPaymentId;

    if (order.orderStatus === "payment_pending") {
      order.orderStatus = "placed";
    } else if (order.orderStatus === "cancelled") {
      console.warn(
        `REFUND NEEDED: ${order.orderNumber} cancel tha, par payment aa gayi`,
      );
    }

    await order.save();
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    // 500 par Razorpay dobara bhejega, jo DB error me sahi hai
    return res.status(500).json({ message: "Webhook process nahi ho paya" });
  }
});

export default router;
