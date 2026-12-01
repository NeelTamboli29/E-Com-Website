const router = require("express").Router();
const orderController = require("../controllers/order.controller");
const { verifyToken } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");

router.get("/", verifyToken, orderController.listOrders);
router.get("/:order_id", verifyToken, orderController.getOrderById);
router.patch("/:order_id/status", verifyToken, authorizeRoles("manager"), orderController.updateOrderStatus);
router.post("/:order_id/cancellations", verifyToken, orderController.cancelOrder);

module.exports = router;