const express = require("express");
const paymentController = require("../controller/Payment.controller");
const routes = express.Router();

routes.post("/Pay", paymentController.payment);
routes.post("/callback", paymentController.callbackPayment);
// routes.get("/check-status", paymentController.checkTransactionStatus);

module.exports = { routes };
