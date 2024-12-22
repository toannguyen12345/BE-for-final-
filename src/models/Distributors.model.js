const { default: mongoose } = require("mongoose");

const distributorSchema = mongoose.Schema(
  {
    distributorName: {
      type: String,
      required: true,
      unique: true,
    },
    distributorEmail: {
      type: String,
      required: true,
      unique: true,
    },
    distributorPhone: {
      type: String,
      required: false,
    },
    distributorAddress: {
      type: String,
      required: false,
    },
    distributorCountry: {
      type: String,
      required: false,
    },
    IMG: {
      type: String,
      required: false,
    },
    isActive: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Distributor", distributorSchema);
