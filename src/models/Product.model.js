const { default: mongoose } = require("mongoose");

const productSchema = mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
    },
    productDescription: {
      type: String,
      required: true,
    },
    ProductPrice: {
      type: Number,
      required: true,
      min: 1,
    },
    ProductQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    IMG: {
      type: String,
      required: true,
    },
    category: {
    type: String,
      enum: ['Leafy','Root','Cruciferous','Fruiting','Herbs'],
 
    },
    distributor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Distributor",
    },
    productNameNormalized: {
      type: String,
    },
  },
  { versionKey: false }
);

productSchema.pre("save", async function (next) {
  const product = this;
  console.log("Before save", product.productName);

  if (!product.isNew) {
    return next();
  }

  const checkProduct = await mongoose.model("Product").findOne({
    productName: { $regex: "^" + product.productName + "$", $options: "" },
  });
  console.log(checkProduct);
  if (checkProduct) {
    console.log("Product already exists");
    return next(new Error("Product already exists"));
  }
  next();
});
// productSchema.index({ productName: "text" });
module.exports = mongoose.model("Product", productSchema);
