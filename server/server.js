import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import productRoutes from "./routes/ProductRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import webhookRoutes from "./routes/webhookRoutes.js";
import { expirePendingOrders } from "./stock.js";

const app = express();

app.use(cors());
app.use(
  "/api/webhooks/razorpay",
  express.raw({ type: "application/json" }),
  webhookRoutes,
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Raj Collection API chal raha hai");
});

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payments", paymentRoutes);

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    expirePendingOrders().catch(console.error);
    setInterval(
      () => expirePendingOrders().catch(console.error),
      10 * 60 * 1000,
    );
    app.listen(PORT, () => console.log(`Server: http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
