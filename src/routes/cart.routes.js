const router = require("express").Router();
const cartController = require("../controllers/cart.controller");
const { verifyToken } = require("../middleware/auth.middleware");

router.get("/", verifyToken, cartController.getCart);
router.post("/items", verifyToken, cartController.addCartItem);
router.patch("/items/:sku", verifyToken, cartController.updateCartItem);
router.delete("/items/:sku", verifyToken, cartController.removeCartItem);
router.post("/checkout", verifyToken, cartController.createCheckout);

module.exports = router;