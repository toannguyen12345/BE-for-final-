const axios = require("axios");
const moment = require("moment");
const CryptoJS = require("crypto-js");
const Cart = require("../models/Cart.model");
const Order = require("../models/Order.model");
const mongoose = require("mongoose");
const Product = require("../models/Product.model");

const config = {
  app_id: "2553",
  key1: "PcY4iZIKFCIdgZvA6ueMcMHHUbRLYjPL",
  key2: "kLtgPl8HHhfvMuDHPwKfgfsY4Ydm9eIz",
  endpoint: "https://sb-openapi.zalopay.vn/v2/create",
  querytransaction: "https://sb-openapi.zalopay.vn/v2/query",
  callback_url: "https://7035-116-110-126-121.ngrok-free.app/API/Payment/callback"
};

const createOrder = (totalPay, productIds, userId) => {
  const transID = Math.floor(Math.random() * 1000000);
  return {
    app_id: config.app_id,
    app_trans_id: `${moment().format("YYMMDD")}_${transID}`,
    app_user: "user123",
    app_time: Date.now(),
    item: JSON.stringify(productIds),
    embed_data: JSON.stringify({
      redirecturl: "http://localhost:5173/user/history",
      userId: userId,
    }),
    amount: totalPay,
    description: `Fresh&Clean - Payment for the order #${transID}`,
    bank_code: "zalopayapp",
    callback_url:
      "https://d813-2405-4802-b544-3e10-5c56-783c-8acf-d1f0.ngrok-free.app/API/Payment/callback",
  };
};

const calculateMac = (order) => {
  const data =
    config.app_id +
    "|" +
    order.app_trans_id +
    "|" +
    order.app_user +
    "|" +
    order.amount +
    "|" +
    order.app_time +
    "|" +
    order.embed_data +
    "|" +
    order.item;

  return CryptoJS.HmacSHA256(data, config.key1).toString();
};

const payment = async (req, res) => {
  try {
    const { totalPayment, productIds, userId } = req.body;
    console.log("Payment request received:", {
      totalPayment,
      productIds,
      userId,
    });

    // Lấy thông tin cart items và product IDs thực sự
    const cartItems = await Cart.find({
      _id: { $in: productIds },
    }).populate("product");

    // Lấy product IDs thực sự từ cart items
    const actualProductIds = cartItems.map((item) =>
      item.product._id.toString()
    );
    console.log("Actual product IDs:", actualProductIds);

    // Create ZaloPay order với product IDs thực sự
    const order = createOrder(totalPayment, actualProductIds, userId);
    order.mac = calculateMac(order);
    console.log("Created ZaloPay order:", order);

    const response = await axios.post(config.endpoint, null, { params: order });
    console.log("ZaloPay response:", response.data);

    // Lưu mapping giữa cart IDs và product IDs vào cache hoặc temporary storage
    // (có thể dùng Redis hoặc temporary object)
    paymentMapping[order.app_trans_id] = {
      cartIds: productIds,
      productIds: actualProductIds,
    };

    return res.json(response.data);
  } catch (error) {
    console.error("Payment error:", error);
    return res.status(500).json({
      error: "Payment failed",
      message: error.message,
    });
  }
};

const callbackPayment = async (req, res) => {
  let result = { return_code: 0, return_message: "failed" };

  try {
    const dataStr = req.body.data;
    const reqMac = req.body.mac;
    const mac = CryptoJS.HmacSHA256(dataStr, config.key2).toString();

    if (reqMac !== mac) {
      result.return_code = -1;
      result.return_message = "mac not equal";
    } else {
      const dataJson = JSON.parse(dataStr);
      const productIds = JSON.parse(dataJson.item);
      console.log("productCallback", productIds);

      // Tạo order mới với thông tin sản phẩm
      const newOrder = new Order({
        userId: userId,
        items: [{
          productId: product._id,
          productName: product.productName,
          price: product.ProductPrice,
          quantity: 1
        }],
        totalAmount: dataJson.amount,
        transactionId: dataJson.zp_trans_id.toString(),
        orderToken: dataJson.app_trans_id,
        paymentStatus: 'COMPLETED'
      });

      console.log(
        "Updated order status = success where app_trans_id =",
        dataJson["app_trans_id"]
      );

      result.return_code = 1;
      result.return_message = "success";
    }
  } catch (ex) {
    result.return_code = 0;
    result.return_message = ex.message;
  }

  res.json(result);
};
const checkTransactionStatus = async (req, res) => {
  try {
    const { app_trans_id } = req.query;
    if (!app_trans_id) {
      return res.status(400).json({ error: "Transaction ID is required" });
    }

    const data = {
      app_id: config.app_id,
      app_trans_id: app_trans_id,
    };

    const mac = CryptoJS.HmacSHA256(
      config.app_id + "|" + app_trans_id + "|" + config.key1,
      config.key1
    ).toString();

    const response = await axios.post(config.querytransaction, {
      ...data,
      mac: mac,
    });

    return res.json(response.data);
  } catch (error) {
    console.error("Check status error:", error);
    return res.status(500).json({ error: error.message });
  }
};

// Temporary storage for payment mapping
const paymentMapping = {};

module.exports = { payment, callbackPayment, checkTransactionStatus };
