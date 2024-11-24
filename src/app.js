const express = require("express");
const compression = require("compression");
const bodyParser = require("body-parser");
const cors = require("cors");
const morgan = require("morgan");
const userRouter = require("./router/user.routes");
const productRouter = require("./router/product.routes");
const cartRouter = require("./router/cart.routes");
const categoryRouter = require("./router/category.routes");
const account = require("./router/account.routes");
const app = express();
const axios = require("axios").default; // npm install axios
const CryptoJS = require("crypto-js"); // npm install crypto-js
const moment = require("moment"); // npm install moment
const paymentRouter = require("./router/payment.routes");
const http = require("http");
const server = http.createServer(app);

// APP INFO
const config = {
  app_id: "2553",
  key1: "PcY4iZIKFCIdgZvA6ueMcMHHUbRLYjPL",
  key2: "kLtgPl8HHhfvMuDHPwKfgfsY4Ydm9eIz",
  endpoint: "https://sb-openapi.zalopay.vn/v2/create",
};
require("dotenv").config();
app.use(compression());
app.set("json spaces", 4);
app.use(morgan("dev"));
app.use(express.json());
app.use(
  cors({
    origin: "*",
  })
);
const socketIo = require("socket.io")(server, {
  cors: {
    origin: "*",
  },
});
socketIo.use((socket, next) => {
  const token = socket.handshake.query.token;
  // Xác thực token ở đây
  jwt.verify(token, "YOUR_SECRET_KEY", function (err, decoded) {
    if (err) return next(new Error("Authentication error"));
    socket.decoded = decoded;
    next();
  });
});
socketIo.on("connection", (socket) => {
  console.log("New client connected" + socket.id);

  socket.emit("getId", socket.id);

  socket.on("sendDataClient", function (data) {
    console.log(data);
    socketIo.emit("sendDataServer", { data });
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected");
  });
});

app.use("/API/user", userRouter.routes);
app.use("/API/product", productRouter.routes);
app.use("/API/cart", cartRouter.routes);
app.use("/API/category", categoryRouter.routes);
app.use("/API/account", account.routes);
app.use("/API/Payment", paymentRouter.routes);
app.use(express.urlencoded({ extended: false }));

module.exports = { app, server };
