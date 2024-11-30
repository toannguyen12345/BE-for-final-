const express = require("express");
const compression = require("compression");
const bodyParser = require("body-parser");
const cors = require("cors");
const morgan = require("morgan");
const userRouter = require("./router/user.routes");
const productRouter = require("./router/product.routes");
const cartRouter = require("./router/cart.routes");
const categoryRouter = require("./router/category.routes");
const accountRouter = require("./router/account.routes");
const paymentRouter = require("./router/payment.routes");
const discountRouter = require("./router/discount.routes");
const distributorRouter = require("./router/distributor.routes");
const account=require("./router/account.routes")
const chatGPTRoutes = require('./router/ChatGPT.routes');
require("dotenv").config();
const app = express();
const axios = require("axios").default; 
const CryptoJS = require("crypto-js"); 
const moment = require("moment"); 


const { routes: orderRoutes } = require("./router/order.routes");

app.use(cors({
  origin: ['http://localhost:5173'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(compression());
app.set("json spaces", 4);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));  

app.use('/API/chatgpt', chatGPTRoutes);
// Log để debug
console.log("Available routes:");
app._router.stack.forEach(layer => {
  if (layer.route) {
    console.log(`${Object.keys(layer.route.methods)} ${layer.route.path}`);
  }
});

app.use("/API/Order", orderRoutes);
app.use("/API/user", userRouter.routes);
app.use("/API/product", productRouter.routes);
app.use("/API/cart", cartRouter.routes);
app.use("/API/category", categoryRouter.routes);
app.use("/API/account", account.routes);
app.use("/API/Payment", paymentRouter.routes);
app.use("/API/Discount", discountRouter.routes);
app.use("/API/Distributor", distributorRouter.routes);

console.log("Registering routes...");

app._router.stack.forEach(function(r){
  if (r.route && r.route.path){
    console.log("Registered route:", r.route.path)
  }
});

module.exports = app;
