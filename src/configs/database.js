const mongoose = require("mongoose");

const configDatabase = () => {
  mongoose
    .connect(process.env.MONGODB_URI || "mongodb://localhost:27017/beclone")
    .then(() => console.log("Connected!"));
};
module.exports = configDatabase;

