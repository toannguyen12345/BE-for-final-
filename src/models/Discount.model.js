const { default: mongoose } = require("mongoose");

const discountSchema = mongoose.Schema(
  {
    discountName: {
      type: String,
      required: true,
    },
    discountCode: {
      type: String,
      required: true,
    },
    discountValue: {
      type: Number,
      required: true,
      min: 1,
    },
    startDate: {
      type: String,
      required: true,
    },
    expiryDate: {
      type: String,
      required: true,
    },
    discountType: {
      type: String,
      enum: ["fixed", "percent"], // Cho phép hai loại giá trị: cố định hoặc phần trăm
      required: true,
    },
  },
  { versionKey: false }
);


discountSchema.pre("save", async function (next) {
  const discount = this;
  console.log("Before save", discount.discountCode);

  const checkDiscount = await mongoose.model("Discount").findOne({
    discountCode: { $regex: "^" + discount.discountCode + "$", $options: "i" },
  });

  if (checkDiscount) {
    console.log("Discount code already exists");
    return next(new Error("Discount code already exists"));
  }
  next();
});

module.exports = mongoose.model("Discount", discountSchema);
