const db = require("../config/db");

function getAvailableStock(sku) {
  const product = db.products.find((p) => p.sku === sku);
  if (!product) return null;

  const now = Date.now();
  db.reservations = db.reservations.filter((r) => r.expires_at > now);

  const reservedQty = db.reservations
    .filter((r) => r.sku === sku)
    .reduce((sum, r) => sum + r.quantity, 0);

  return {
    sku,
    physical_stock: product.stock,
    reserved_stock: reservedQty,
    available_stock: Math.max(0, product.stock - reservedQty)
  };
}

exports.getStock = (req, res) => {
  const stockInfo = getAvailableStock(req.params.sku);
  if (!stockInfo) {
    return res.status(404).json({ error: { code: "SKU_NOT_FOUND", message: "SKU not found." } });
  }
  res.status(200).json(stockInfo);
};

exports.reserveStock = (req, res) => {
  const { checkout_id, sku, quantity, ttl_seconds = 600 } = req.body;
  if (!checkout_id || !sku || !Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({
      error: { code: "VALIDATION_ERROR", message: "checkout_id, sku, and positive integer quantity are required." }
    });
  }

  const stockInfo = getAvailableStock(sku);
  if (!stockInfo) {
    return res.status(404).json({ error: { code: "SKU_NOT_FOUND", message: "SKU not found." } });
  }

  if (quantity > stockInfo.available_stock) {
    return res.status(409).json({
      error: { code: "INSUFFICIENT_STOCK", message: `Only ${stockInfo.available_stock} units available.` }
    });
  }

  const reservation = {
    reservation_id: `res_${Date.now()}`,
    checkout_id,
    sku,
    quantity,
    expires_at: Date.now() + ttl_seconds * 1000
  };

  db.reservations.push(reservation);
  res.status(201).json({
    ...reservation,
    expires_at_iso: new Date(reservation.expires_at).toISOString()
  });
};

exports.getAvailableStock = getAvailableStock; 