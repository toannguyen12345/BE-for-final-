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
const axios = require("axios").default; // npm install axios
const CryptoJS = require("crypto-js"); // npm install crypto-js
const moment = require("moment"); // npm install moment
const http = require("http");
const { Socket } = require("socket.io");
const server = http.createServer(app);
const verifyScoket = require("./middleware/socket");
const {
  initializeSocketServer,
} = require("./controller/ChatWebsocket.controller.js");

// APP INFO
const config = {
  app_id: "2553",
  key1: "PcY4iZIKFCIdgZvA6ueMcMHHUbRLYjPL",
  key2: "kLtgPl8HHhfvMuDHPwKfgfsY4Ydm9eIz",
  endpoint: "https://sb-openapi.zalopay.vn/v2/create",
};
require("dotenv").config();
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
initializeSocketServer(socketIo);
// let users = {
//   admin: [],
//   user: [],
// };
// socketIo.use(verifyScoket);
// socketIo.on("connection", (socket) => {
//   if (socket.role) {
//     let role = socket.role[0];

//     if (role) {
//       users[role].push(socket);
//       console.log(
//         "New client connected with role",
//         role,
//         "Socket ID:",
//         socket.id
//       );
//     } else {
//       console.error("Undefined or incorrect role for socket:", socket.id);
//     }
//   } else {
//     console.error("Undefined or incorrect role for socket:", socket.id);
//   }

//   socket.emit("getId", socket.role);
//   socket.emit("getIdAccount", socket.id);

//   socket.on("sendDataClient", function (data) {
//     console.log("du lieu nhan", data);
//     if (users[data.to]) {
//       users[data.to].forEach((s) => {
//         s.emit(
//           "sendDataServer",
//           {
//             sender: socket.role,
//             content: data.content,
//           },
//           function () {
//             console.log(
//               "gui di sender :",
//               socket.role,
//               "conten:",
//               data.content
//             );
//           }
//         );
//       });
//     } else {
//       console.log("Role not defined or no users connected with role:", data.to);
//     }
//   });

//   socket.on("disconnect", () => {
//     users[socket.role] = users[socket.role].filter((s) => s !== socket);
//     console.log("Client disconnected");
//   });
// });
app.use("/uploads", express.static("uploads"));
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

module.exports = { app, server };
