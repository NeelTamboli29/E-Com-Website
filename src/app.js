const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const inventoryRoutes = require("./routes/inventory.routes");
const cartRoutes = require("./routes/cart.routes");
const paymentRoutes = require("./routes/payment.routes");
const orderRoutes = require("./routes/order.routes");
const errorHandler = require("./middleware/error.middleware");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => res.status(200).json({ status: "ok" }));

app.use("/v1/auth", authRoutes);
app.use("/v1/products", productRoutes);
app.use("/v1/inventory", inventoryRoutes);
app.use("/v1/carts", cartRoutes);
app.use("/v1/payments", paymentRoutes);
app.use("/v1/orders", orderRoutes);

app.use(errorHandler);

module.exports = app;