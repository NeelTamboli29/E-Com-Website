const router = require("express").Router();
const cartController = require("../controllers/cart.controller");
const { verifyToken } = require("../middleware/auth.middleware");

router.get("/", verifyToken, cartController.getCart);
router.post("/items", verifyToken, cartController.addCartItem);
router.post("/checkout", verifyToken, cartController.createCheckout);

module.exports = router;