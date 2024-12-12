const { getAllOrders, getOrdersByUserId } = require("../controller/Order.controller");
const express = require("express");
const routes = express.Router();
const { Verify } = require("../middleware/Auth");


routes.get('/all', getAllOrders)
routes.use(Verify);



console.log("Setting up order routes");

routes.get('/list/:userId', getOrdersByUserId);
console.log("Order routes registered:", routes.stack.map(r => r.route?.path));

module.exports = { routes };
