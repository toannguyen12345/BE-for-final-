const express = require("express");
const compression = require("compression");
const bodyParser = require("body-parser");
const cors = require("cors");
const morgan = require("morgan");
const userRouter = require("./router/user.routes");
const productRouter = require("./router/product.routes");
const accountRouter = require("./router/account.routes");
const discountRouter = require("./router/discount.routes");
const cartRouter = require("./router/cart.routes");
const orderRouter = require("./router/order.routes");
const app = express();
const axios = require("axios").default;
const CryptoJS = require("crypto-js");
const moment = require("moment");
const http = require("http");
const server = http.createServer(app);
const verifyScoket = require("./middleware/socket");
const { routes: orderRoutes } = require("./router/order.routes");
const { initializeSocketServer } = require("./controller/ChatWebsocket.controller.js");

// APP INFO
const config = {
  app_id: "2553",
  key1: "PcY4iZIKFCIdgZvA6ueMcMHHUbRLYjPL",
  key2: "kLtgPl8HHhfvMuDHPwKfgfsY4Ydm9eIz",
  endpoint: "https://sb-openapi.zalopay.vn/v2/create",
};

// Middleware
app.use(compression());
app.set("json spaces", 4);
app.use(morgan("dev"));
app.use(express.json());
app.use(cors({ origin: "*" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// Socket.io setup
const socketIo = require("socket.io")(server, {
  cors: { origin: "*" }
});

app.use("/API/user", userRouter.routes);
app.use("/API/product", productRouter.routes);
app.use("/API/cart", cartRouter.routes);
app.use("/API/account", accountRouter.routes);
app.use("/API/Discount", discountRouter.routes);
app.use("/API/order", orderRouter.routes);

// Log available routes
console.log("Available routes:");
app._router.stack.forEach(layer => {
  if (layer.route) {
    console.log(`${Object.keys(layer.route.methods)} ${layer.route.path}`);
  }
});

// Initialize socket server
initializeSocketServer(socketIo);

module.exports = { app, server };
