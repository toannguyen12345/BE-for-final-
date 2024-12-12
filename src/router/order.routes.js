const { getOrdersByUserId, getOrdersByDistributorProducts, getAllOrders } = require("../controller/Order.controller");
const express = require("express");
const routes = express.Router();
const { Verify } = require("../middleware/Auth");

// Route để lấy tất cả đơn hàng mà không cần xác thực
routes.get('/all', getAllOrders); // Khô
routes.use(Verify);
routes.get('/list/:userId', getOrdersByUserId);
routes.get('/distributor-products/:distributorId', getOrdersByDistributorProducts);

console.log("Order routes registered:", routes.stack.map(r => r.route?.path));

module.exports = { routes };