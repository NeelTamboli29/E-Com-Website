const router = require("express").Router();
const productController = require("../controllers/product.controller");
const { verifyToken } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");

router.get("/", productController.listProducts);
router.get("/:sku", productController.getProductBySku);
router.post("/", verifyToken, authorizeRoles("manager"), productController.createProduct);
router.patch("/:sku", verifyToken, authorizeRoles("manager"), productController.updateProduct);

module.exports = router;