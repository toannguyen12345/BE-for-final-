const axios = require("axios");
const moment = require("moment");
const CryptoJS = require("crypto-js");

const config = {
  app_id: "2553",
  key1: "PcY4iZIKFCIdgZvA6ueMcMHHUbRLYjPL",
  key2: "kLtgPl8HHhfvMuDHPwKfgfsY4Ydm9eIz",
  endpoint: "https://sb-openapi.zalopay.vn/v2/create",
};

// Hàm tạo đối tượng order
const createOrder = (totalPay) => {
  const transID = Math.floor(Math.random() * 1000000);
  return {
    app_id: config.app_id,
    app_trans_id: `${moment().format("YYMMDD")}_${transID}`, // Tạo mã giao dịch
    app_user: "user123",
    app_time: Date.now(), // milliseconds
    item: JSON.stringify([]),
    embed_data: JSON.stringify({ redirecturl: "http://localhost:5173/" }),
    amount: totalPay,
    description: `Fresh&Clean - Payment for the order #${transID}`,
    bank_code: "zalopayapp",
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
  console.log("tét", req.body.totalPayment);
  const totalPay = req.body.totalPayment;

  if (!totalPay) {
    return res.status(400).json({ error: "Total payment is required" });
  }

  // Tạo order từ tổng số tiền thanh toán
  const order = createOrder(totalPay);

  // Tính toán mã mac
  order.mac = calculateMac(order);

  try {
    const response = await axios.post(config.endpoint, null, { params: order });
    console.log(response);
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

module.exports = { payment };
