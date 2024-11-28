const { default: mongoose } = require("mongoose");

const userSchema = mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
    },
    userBirthDay: {
      type: String,
      required: false,
    },
    userEmail: {
      type: String,
      required: false,
    },
    userAddress: {
      type: String,
      required: false,
    },
    IMG: {
      type: String,
      required: false,
    },
  },
  { versionKey: false }
);

module.exports = mongoose.model("User", userSchema);
