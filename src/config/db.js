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
            category: "electronics",
            unit_price: 2200.0,
            gst_rate: 0.18,
            stock: 25,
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