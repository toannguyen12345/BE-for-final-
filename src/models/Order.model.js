// models/Order.js

const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        productName: String,
        price: Number,
        quantity: {
          type: Number,
          default: 1,
        },
      },  
    ],
    totalAmount: Number,
    paymentMethod: {
      type: String,
      enum: ["CASH", "ZALOPAY"],
      default: "ZALOPAY",
      required: true,
    },
    zalopayDetails: {
      transactionId: {
        type: String,
        default: null,
      },
      orderToken: {
        type: String,
        default: null,
      },
    },
    deliverStatus: {
      type: String,
      enum: ["pending", "delivered", "canceled","delivering"],
      default: "pending",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

OrderSchema.pre("save", async function (next) {
  if (!this.orderNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    const lastOrder = await this.constructor
      .findOne({
        orderNumber: new RegExp(`^${year}${month}${day}`),
      })
      .sort({ orderNumber: -1 });

    let sequence = "001";
    if (lastOrder && lastOrder.orderNumber) {
      const lastSequence = parseInt(lastOrder.orderNumber.slice(-3));
      sequence = String(lastSequence + 1).padStart(3, "0");
    }

    this.orderNumber = `${year}${month}${day}${sequence}`;
  }
  next();
});

module.exports = mongoose.model("Order", OrderSchema);
