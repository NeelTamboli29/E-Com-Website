const db = require("../config/db");

exports.listProducts = (req, res) => {
    const { category, q } = req.query;
    let results = db.products.filter((p) => p.status === "active");

    if (category) {
        results = results.filter((p) => p.category.toLowerCase() === category.toLowerCase());
    }
    if (q) {
        const term = q.toLowerCase().trim();
        results = results.filter(
            (p) => p.title.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)
        );
    }

    res.status(200).json({ count: results.length, results });
};

exports.getProductBySku = (req, res) => {
    const product = db.products.find((p) => p.sku === req.params.sku && p.status === "active");
    if (!product) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Product not found." } });
    }
    res.status(200).json(product);
};

exports.createProduct = (req, res) => {
    const { sku, title, category = "general", unit_price, gst_rate = 0.18, stock = 0 } = req.body;

    if (!sku || !title || typeof unit_price !== "number" || unit_price <= 0) {
        return res.status(400).json({
            error: { code: "VALIDATION_ERROR", message: "Valid 'sku', 'title', and positive 'unit_price' are required." }
        });
    }

    if (db.products.some((p) => p.sku === sku)) {
        return res.status(409).json({
            error: { code: "DUPLICATE_SKU", message: `SKU '${sku}' already exists.` }
        });
    }

    const newProduct = {
        product_id: `prod_${Date.now()}`,
        sku: sku.trim(),
        title: title.trim(),
        category: category.trim(),
        unit_price: Number(unit_price.toFixed(2)),
        gst_rate,
        stock,
        status: "active"
    };

    db.products.push(newProduct);
    res.status(201).json(newProduct);
};

exports.updateProduct = (req, res) => {
    const product = db.products.find((p) => p.sku === req.params.sku);
    if (!product) {
        return res.status(404).json({ error: { code: "NOT_FOUND", message: "Product not found." } });
    }

    const { title, unit_price, stock, status } = req.body;
    if (title !== undefined) product.title = title;
    if (typeof unit_price === "number" && unit_price > 0) product.unit_price = Number(unit_price.toFixed(2));
    if (Number.isInteger(stock) && stock >= 0) product.stock = stock;
    if (status === "active" || status === "draft") product.status = status;

    res.status(200).json(product);
};