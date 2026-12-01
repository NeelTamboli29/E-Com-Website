const router = require("express").Router();
const paymentController = require("../controllers/payment.controller");
const { verifyToken } = require("../middleware/auth.middleware");

router.post("/intents", verifyToken, paymentController.createPaymentIntent);
router.post("/webhooks", paymentController.handleWebhook);

module.exports = router;