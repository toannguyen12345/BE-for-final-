const express = require("express");
const paymentController = require("../controller/Payment.controller");
const routes = express.Router();

routes.post("/Pay", paymentController.payment);

module.exports = { routes };
