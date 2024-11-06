const { default: mongoose } = require("mongoose");

const categorySchema = mongoose.Schema(
  {
    categoryName: String,
  },
  { versionKey: false }
);
module.exports = mongoose.model("category", categorySchema);
