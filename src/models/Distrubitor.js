const { default: mongoose } = require("mongoose");

const distrubitorSchema = mongoose.Schema(
  {
    distrubitorName: {
      type: String,
      required: true,
    },
    distrubitorAddress: {
      type: String,
      required: true,
    },
    distrubitorCountry: {
      type: String,
      required: true,
    },
    distrubitorPhoneNumber: {
      type: String,
      required: true,
    },
    distrubitorDecription: {
      type: String,
      required: true,
    },
  },
  { versionKey: false }
);
module.exports = mongoose.model("distrubitor", distrubitorSchema);
