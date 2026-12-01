const bcrypt = require("bcryptjs");

const db = {
    users: [
        {
            user_id: "usr_mgr_01",
            name: "Store Operations",
            email: "manager@store.com",
            password_hash: bcrypt.hashSync("Manager@123", 10),
            role: "manager"
        },
        {
            user_id: "usr_cust_01",
            name: "Aarav Patel",
            email: "customer@store.com",
            password_hash: bcrypt.hashSync("Customer@123", 10),
            role: "customer"
        }
    ],
    products: [
        {
            product_id: "prod_101",
            sku: "WMK-BLK-01",
            title: "Wireless Mechanical Keyboard",
            subtitle: "Tactile switches, compact wireless build",
            category: "electronics",
            unit_price: 4500.0,
            gst_rate: 0.18,
            stock: 15,
            status: "active"
        },
        {
            product_id: "prod_102",
            sku: "MOU-PRO-02",
            title: "Ergonomic Wireless Mouse",
            subtitle: "Precision tracking for all-day focus",
            category: "electronics",
            unit_price: 2200.0,
            gst_rate: 0.18,
            stock: 25,
            status: "active"
        },
        {
            product_id: "prod_103",
            sku: "NKT-HDP-01",
            title: "NKT Studio headphones",
            subtitle: "Over-ear, built for long listening",
            category: "audio",
            unit_price: 4999.0,
            gst_rate: 0.18,
            stock: 20,
            status: "active"
        },
        {
            product_id: "prod_104",
            sku: "NKT-WTC-01",
            title: "NKT Watch",
            subtitle: "Your day, on your wrist",
            category: "wearables",
            unit_price: 6499.0,
            gst_rate: 0.18,
            stock: 15,
            status: "active"
        },
        {
            product_id: "prod_105",
            sku: "NKT-BAG-01",
            title: "NKT Carry bag",
            subtitle: "Light, tough and easy to pack",
            category: "bags",
            unit_price: 1999.0,
            gst_rate: 0.18,
            stock: 30,
            status: "active"
        }
    ],
    coupons: {
        WELCOME500: { discount: 500.0, min_subtotal: 3000.0, active: true }
    },
    reservations: [],
    carts: {},
    checkouts: {},
    payments: {},
    idempotencyKeys: {},
    orders: []
};

module.exports = db;