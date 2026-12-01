const db = require("../config/db");
const { getAvailableStock } = require("./inventory.controller");

function computePricing(items, couponCode = null) {
    let subtotal = 0;
    for (const item of items) {
        subtotal += item.unit_price * item.quantity;
    }
    subtotal = Number(subtotal.toFixed(2));

    let discount_amount = 0;
    if (couponCode && db.coupons[couponCode]) {
        const coupon = db.coupons[couponCode];
        if (coupon.active && subtotal >= coupon.min_subtotal) {
            discount_amount = coupon.discount;
        }
    }

    const taxable_amount = Number(Math.max(0, subtotal - discount_amount).toFixed(2));
    const discountRatio = subtotal > 0 ? taxable_amount / subtotal : 0;

    let gst_amount = 0;
    for (const item of items) {
        const discountedLine = item.unit_price * item.quantity * discountRatio;
        gst_amount += discountedLine * item.gst_rate;
    }
    gst_amount = Number(gst_amount.toFixed(2));

    const shipping_fee = taxable_amount > 0 && taxable_amount < 1000 ? 50.0 : 0.0;
    const grand_total = Number((taxable_amount + gst_amount + shipping_fee).toFixed(2));

    return { subtotal, discount_amount, taxable_amount, gst_amount, shipping_fee, grand_total };
}

exports.getCart = (req, res) => {
    const items = db.carts[req.user.user_id] || [];
    const couponCode = req.query.coupon_code ? String(req.query.coupon_code).toUpperCase().trim() : null;
    res.status(200).json({
        user_id: req.user.user_id,
        items,
        pricing_summary: computePricing(items, couponCode)
    });
};

exports.addCartItem = (req, res) => {
    const { sku, quantity } = req.body;
    if (!sku || !Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
            error: { code: "VALIDATION_ERROR", message: "Valid 'sku' and positive integer 'quantity' are required." }
        });
    }

    const product = db.products.find((p) => p.sku === sku && p.status === "active");
    if (!product) {
        return res.status(404).json({ error: { code: "SKU_NOT_FOUND", message: "Product not found." } });
    }

    if (!db.carts[req.user.user_id]) db.carts[req.user.user_id] = [];
    const cart = db.carts[req.user.user_id];
    const existing = cart.find((i) => i.sku === sku);
    const newQty = existing ? existing.quantity + quantity : quantity;

    const stockInfo = getAvailableStock(sku);
    if (newQty > stockInfo.available_stock) {
        return res.status(409).json({
            error: { code: "INSUFFICIENT_STOCK", message: `Only ${stockInfo.available_stock} units available.` }
        });
    }

    if (existing) {
        existing.quantity = newQty;
        existing.unit_price = product.unit_price;
    } else {
        cart.push({
            sku: product.sku,
            title: product.title,
            unit_price: product.unit_price,
            gst_rate: product.gst_rate,
            quantity
        });
    }

    res.status(200).json({
        user_id: req.user.user_id,
        items: cart,
        pricing_summary: computePricing(cart)
    });
};

exports.updateCartItem = (req, res) => {
    const { sku } = req.params;
    const { quantity } = req.body;
    if (!Number.isInteger(quantity) || quantity < 0) {
        return res.status(400).json({
            error: { code: "VALIDATION_ERROR", message: "Non-negative integer 'quantity' is required." }
        });
    }

    if (!db.carts[req.user.user_id]) db.carts[req.user.user_id] = [];
    const cart = db.carts[req.user.user_id];
    const index = cart.findIndex((i) => i.sku === sku);
    if (index === -1) {
        return res.status(404).json({ error: { code: "ITEM_NOT_FOUND", message: "Item not in cart." } });
    }

    if (quantity === 0) {
        cart.splice(index, 1);
    } else {
        const product = db.products.find((p) => p.sku === sku && p.status === "active");
        if (!product) {
            return res.status(404).json({ error: { code: "SKU_NOT_FOUND", message: "Product not found." } });
        }
        const stockInfo = getAvailableStock(sku);
        if (quantity > stockInfo.available_stock) {
            return res.status(409).json({
                error: { code: "INSUFFICIENT_STOCK", message: `Only ${stockInfo.available_stock} units available.` }
            });
        }
        cart[index].quantity = quantity;
        cart[index].unit_price = product.unit_price;
    }

    res.status(200).json({
        user_id: req.user.user_id,
        items: cart,
        pricing_summary: computePricing(cart)
    });
};

exports.removeCartItem = (req, res) => {
    const { sku } = req.params;
    const cart = db.carts[req.user.user_id] || [];
    db.carts[req.user.user_id] = cart.filter((i) => i.sku !== sku);

    res.status(200).json({
        user_id: req.user.user_id,
        items: db.carts[req.user.user_id],
        pricing_summary: computePricing(db.carts[req.user.user_id])
    });
};

exports.createCheckout = (req, res) => {
    const { coupon_code, shipping_address } = req.body;
    const cart = db.carts[req.user.user_id] || [];

    if (cart.length === 0) {
        return res.status(400).json({ error: { code: "EMPTY_CART", message: "Cannot checkout with an empty cart." } });
    }

    const normalizedCoupon = coupon_code ? coupon_code.toUpperCase().trim() : null;
    if (normalizedCoupon) {
        const coupon = db.coupons[normalizedCoupon];
        const rawSubtotal = cart.reduce((s, i) => s + i.unit_price * i.quantity, 0);
        if (!coupon || !coupon.active || rawSubtotal < coupon.min_subtotal) {
            return res.status(422).json({
                error: { code: "INVALID_COUPON", message: "Coupon is invalid, expired, or minimum order value not met." }
            });
        }
    }

    const checkout_id = `chk_${Date.now()}`;
    const pricing_summary = computePricing(cart, normalizedCoupon);

    const checkoutRecord = {
        checkout_id,
        user_id: req.user.user_id,
        items: JSON.parse(JSON.stringify(cart)),
        shipping_address: shipping_address || "Atladara, Vadodara, Gujarat",
        coupon_code: normalizedCoupon,
        pricing_summary,
        status: "pending_payment",
        created_at: new Date().toISOString()
    };

    db.checkouts[checkout_id] = checkoutRecord;
    res.status(201).json(checkoutRecord);
};