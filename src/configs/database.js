const mongoose = require("mongoose");
require("dotenv").config();

const configDatabase = () => {
  mongoose
    .connect(process.env.MONGODB_URL)
    .then(() => console.log("Connected!"));
};
module.exports = configDatabase;
