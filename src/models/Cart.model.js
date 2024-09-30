const { default: mongoose } = require("mongoose");

const cartSchema = mongoose.Schema(
  {
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          default: 1,
        },
      },
    ],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { versionKey: false }
);

// cartSchema.pre("save", async function (next) {
//   const cart = this;
//   console.log("test1", cart.products);
//   const products = cart.products;
//   console.log("test2", products);
//   for (let i = 0; i < products.length; i++) {
//     const product = products[i];
//     const productFind = await mongoose
//       .model("Product")
//       .findById(product.product);
//     if (!productFind) {
//       console.log("Product not found");
//       return next(new Error("Product not found"));
//     }
//   }
//   const userFind = await mongoose.model("User").findById(cart.user);
//   if (!userFind) {
//     return next(new Error("User not found"));
//   }
//   next();
// });

// cartSchema.pre("save", async function (next) {
//   try {
//     const cart = this;
//     console.log("2213213");
//     const products = cart.products;
//     const productChecks = products.map(async (product) => {
//       const productFind = await mongoose
//         .model("Product")
//         .findById(product.product);
//       if (!productFind) {
//         throw new Error("Product not found");
//       }
//     });

//     await Promise.all(productChecks);
//     const userFind = await mongoose.model("User").findById(cart.user);
//     if (!userFind) {
//       throw new Error("User not found");
//     }

//     next();
//   } catch (err) {
//     console.log("hehehe", err);
//     next(err);
//   }
// });

module.exports = mongoose.model("Cart", cartSchema);
