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
require("dotenv").config();
const app = express();
const axios = require("axios").default; // npm install axios
const CryptoJS = require("crypto-js"); // npm install crypto-js
const moment = require("moment"); // npm install moment
const paymentRouter = require("./router/payment.routes");
const http = require("http");
const { Socket } = require("socket.io");
const server = http.createServer(app);
const verifyScoket = require("./middleware/socket");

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
// const socketIo = require("socket.io")(server, {
//   cors: {
//     origin: "*",
//   },
// });

// socketIo.use(verifyScoket);
// socketIo.on("connection", (socket) => {
//   console.log("New client connected" + socket.id);

//   socket.emit("getId", socket.id);

//   socket.on("sendDataClient", function (data) {
//     console.log(data);
//     socketIo.emit("sendDataServer", { data });
//   });

//   socket.on("disconnect", () => {
//     console.log("Client disconnected");
//   });
// });

app.use("/API/user", userRouter.routes);
app.use("/API/product", productRouter.routes);
app.use("/API/cart", cartRouter.routes);
app.use("/API/category", categoryRouter.routes);
app.use("/API/account", account.routes);
app.use("/API/Payment", paymentRouter.routes);
app.use("/API/Discount", discountRouter.routes);
app.use("/API/Distributor", distributorRouter.routes);

module.exports = { app, server };
