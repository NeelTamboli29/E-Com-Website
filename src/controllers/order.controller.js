const db = require("../config/db");

exports.listOrders = (req, res) => {
    const orders =
        req.user.role === "manager"
            ? db.orders
            : db.orders.filter((o) => o.user_id === req.user.user_id);

    res.status(200).json({ count: orders.length, results: orders });
};

exports.getOrderById = (req, res) => {
    const order = db.orders.find((o) => o.order_id === req.params.order_id);
    if (!order) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Order not found." } });
    }
    if (req.user.role !== "manager" && order.user_id !== req.user.user_id) {
        return res.status(403).json({ error: { code: "FORBIDDEN", message: "Access denied." } });
    }
    res.status(200).json(order);
};

exports.updateOrderStatus = (req, res) => {
    const { status } = req.body;
    const allowedStates = ["confirmed", "packed", "shipped", "delivered"];
    if (!allowedStates.includes(status)) {
        return res.status(400).json({ error: { code: "INVALID_STATUS", message: "Invalid fulfillment status." } });
    }

    const order = db.orders.find((o) => o.order_id === req.params.order_id);
    if (!order) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Order not found." } });
    }

    order.status = status;
    res.status(200).json(order);
};

exports.cancelOrder = (req, res) => {
    const order = db.orders.find((o) => o.order_id === req.params.order_id);
    if (!order) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Order not found." } });
    }
    if (req.user.role !== "manager" && order.user_id !== req.user.user_id) {
        return res.status(403).json({ error: { code: "FORBIDDEN", message: "Access denied." } });
    }
    if (order.status === "shipped" || order.status === "delivered") {
        return res.status(409).json({
            error: { code: "ORDER_ALREADY_SHIPPED", message: "Shipped or delivered orders cannot be cancelled." }
        });
    }

    order.status = "cancelled";
    for (const item of order.items) {
        const prod = db.products.find((p) => p.sku === item.sku);
        if (prod) prod.stock += item.quantity;
    }

    res.status(200).json(order);
};