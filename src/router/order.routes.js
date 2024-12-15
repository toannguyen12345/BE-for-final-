const {
  getOrdersByUserId,
  getOrdersByDistributorProducts,
  getAllOrders,
  createOrder,
  updateDeliverStatus,
} = require("../controller/Order.controller");
const express = require("express");
const routes = express.Router();
const { Verify } = require("../middleware/Auth");
routes.get("/all", getAllOrders);
routes.put("/update-status/:orderId", updateDeliverStatus);
routes.use(Verify);
routes.get("/list/:userId", getOrdersByUserId);
routes.post("/create", createOrder);
routes.get(
  "/distributor-products/:distributorId",
  getOrdersByDistributorProducts
);

console.log(
  "Order routes registered:",
  routes.stack.map((r) => r.route?.path)
);

module.exports = { routes };
