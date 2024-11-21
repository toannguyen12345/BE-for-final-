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
      required: true,
    },
    distributorAddress: {
      type: String,
      required: true,
    },
    // distributorCountry: {
    //   type: String,
    //   required: true,
    // },
    IMG: {
      type: String,
      required: false,
    },
  },
  { versionKey: false }
);

module.exports = mongoose.model("Distributor", distributorSchema);
