const app = require("./app");
const configDatabase = require("./configs/database");
require("dotenv").config();
const PORT = process.env.PORT || 8888;
configDatabase();

app.listen(process.env.PORT, () => {
  console.log(`server is running at http://localhost:${PORT}`);
});
console.log("Server on port", PORT);
