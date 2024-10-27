const axios = require("axios");
const moment = require("moment");
const CryptoJS = require("crypto-js");
const cart = require("../models/Cart.model");

const config = {
  app_id: "2553",
  key1: "PcY4iZIKFCIdgZvA6ueMcMHHUbRLYjPL",
  key2: "kLtgPl8HHhfvMuDHPwKfgfsY4Ydm9eIz",
  endpoint: "https://sb-openapi.zalopay.vn/v2/create",
};

// Hàm tạo đối tượng order
const createOrder = (totalPay, productIds) => {
  const transID = Math.floor(Math.random() * 1000000);
  return {
    app_id: config.app_id,
    app_trans_id: `${moment().format("YYMMDD")}_${transID}`, // Tạo mã giao dịch
    app_user: "user123",
    app_time: Date.now(), // milliseconds
    item: JSON.stringify(productIds),
    embed_data: JSON.stringify({ redirecturl: "http://localhost:5173/" }),
    amount: totalPay,
    description: `Fresh&Clean - Payment for the order #${transID}`,
    bank_code: "zalopayapp",
    callback_url:
      "https://16b0-2405-4802-b541-e320-c0c4-4791-b1cf-8661.ngrok-free.app/API/Payment/callback",
  };
};

// Hàm tính mã mac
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

  // Tính toán mã mac
  return CryptoJS.HmacSHA256(data, config.key1).toString();
};

const payment = async (req, res) => {
  const { totalPayment, productIds } = req.body;
  console.log("toi", totalPayment, productIds);

  if (!totalPayment || !productIds) {
    return res
      .status(400)
      .json({ error: "Total payment and product IDs are required" });
  }

  const order = createOrder(totalPayment, productIds);

  order.mac = calculateMac(order);

  try {
    const response = await axios.post(config.endpoint, null, { params: order });
    console.log("Payment response:", response.data);
    return res.status(200).json(response.data);
  } catch (error) {
    console.error(
      "Error message:",
      error.response ? error.response.data : error.message
    );
    return res
      .status(500)
      .json({ error: error.response ? error.response.data : "Unknown error" });
  }
};

const callbackPayment = async (req, res) => {
  let result = {};

  try {
    const dataStr = req.body.data;
    const reqMac = req.body.mac;
    const mac = CryptoJS.HmacSHA256(dataStr, config.key2).toString();

    // Kiểm tra callback hợp lệ từ ZaloPay server
    if (reqMac !== mac) {
      result.return_code = -1;
      result.return_message = "mac not equal";
    } else {
      // Thanh toán thành công, cập nhật trạng thái và xóa sản phẩm khỏi giỏ hàng
      const dataJson = JSON.parse(dataStr);
      const productIds = JSON.parse(dataJson.item);
      console.log("productCallback", productIds);

      console.log("Product IDs to remove from cart:", productIds);

      // Giả sử bạn có model Cart, sử dụng lệnh để xóa sản phẩm khỏi giỏ hàng:
      await cart.deleteMany({
        _id: { $in: productIds },
      });

      console.log(
        "Updated order status = success where app_trans_id =",
        dataJson["app_trans_id"]
      );

      result.return_code = 1;
      result.return_message = "success";
    }
  } catch (ex) {
    result.return_code = 0; // ZaloPay server sẽ callback lại (tối đa 3 lần)
    result.return_message = ex.message;
  }

  res.json(result);
};

module.exports = { payment, callbackPayment };
