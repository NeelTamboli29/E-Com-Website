const router = require("express").Router();
const inventoryController = require("../controllers/inventory.controller");
const { verifyToken } = require("../middleware/auth.middleware");

router.get("/:sku", inventoryController.getStock);
router.post("/reservations", verifyToken, inventoryController.reserveStock);

module.exports = router;