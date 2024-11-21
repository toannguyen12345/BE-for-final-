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
require("dotenv").config();
const app = express();
const axios = require("axios").default; // npm install axios
const CryptoJS = require("crypto-js"); // npm install crypto-js
const moment = require("moment"); // npm install moment
const paymentRouter = require("./router/payment.routes");

app.use(compression());
app.set("json spaces", 4);
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors()); 
app.use("/uploads", express.static("uploads"));  
app.use("/API/user", userRouter.routes);
app.use("/API/product", productRouter.routes);
app.use("/API/cart", cartRouter.routes);
app.use("/API/category", categoryRouter.routes);
app.use("/API/account", account.routes);
app.use("/API/Payment", paymentRouter.routes);
app.use("/API/Discount", discountRouter.routes);
app.use("/API/Distributor", distributorRouter.routes);

module.exports = app;
