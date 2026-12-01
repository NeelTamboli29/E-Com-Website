const db = require("../config/db");

exports.createPaymentIntent = (req, res) => {
    const idempotencyKey = req.headers["idempotency-key"];
    if (!idempotencyKey) {
        return res.status(400).json({
            error: { code: "MISSING_IDEMPOTENCY_KEY", message: "Idempotency-Key header is required." }
        });
    }

    if (db.idempotencyKeys[idempotencyKey]) {
        return res.status(200).json(db.idempotencyKeys[idempotencyKey]);
    }

    const { checkout_id, payment_method = "upi" } = req.body;
    const checkout = db.checkouts[checkout_id];

    if (!checkout || checkout.user_id !== req.user.user_id) {
        return res.status(404).json({ error: { code: "CHECKOUT_NOT_FOUND", message: "Checkout session not found." } });
    }

    const payment = {
        payment_id: `pay_${Date.now()}`,
        checkout_id,
        user_id: req.user.user_id,
        payment_method,
        amount: checkout.pricing_summary.grand_total,
        currency: "INR",
        status: "requires_action"
    };

    db.payments[payment.payment_id] = payment;
    db.idempotencyKeys[idempotencyKey] = payment;
    res.status(201).json(payment);
};

exports.handleWebhook = (req, res) => {
    const signature = req.headers["x-webhook-signature"];
    if (signature !== process.env.WEBHOOK_SECRET) {
        return res.status(401).json({ error: { code: "INVALID_SIGNATURE", message: "Webhook signature mismatch." } });
    }

    const { payment_id, event, captured_amount } = req.body;
    const payment = db.payments[payment_id];
    if (!payment) {
        return res.status(404).json({ error: { code: "PAYMENT_NOT_FOUND", message: "Payment record not found." } });
    }

    if (payment.status === "captured") {
        return res.status(200).json({ received: true, status: "already_processed" });
    }

    if (event === "payment.captured" && Number(captured_amount) === payment.amount) {
        payment.status = "captured";
        const checkout = db.checkouts[payment.checkout_id];
        checkout.status = "completed";

        // Deduct physical stock & clear active cart
        for (const item of checkout.items) {
            const prod = db.products.find((p) => p.sku === item.sku);
            if (prod) prod.stock = Math.max(0, prod.stock - item.quantity);
        }
        db.carts[checkout.user_id] = [];

        const order = {
            order_id: `ord_${Date.now()}`,
            user_id: checkout.user_id,
            checkout_id: checkout.checkout_id,
            payment_id: payment.payment_id,
            items: checkout.items,
            pricing_summary: checkout.pricing_summary,
            shipping_address: checkout.shipping_address,
            status: "confirmed",
            created_at: new Date().toISOString()
        };

        db.orders.push(order);
        return res.status(200).json({ received: true, order_id: order.order_id });
    }

    res.status(400).json({ error: { code: "PAYMENT_MISMATCH", message: "Event or captured amount invalid." } });
};