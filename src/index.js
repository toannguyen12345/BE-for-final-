require("dotenv").config();

// Debug Cloudinary ENV variables
console.log("CLOUDINARY_NAME:", process.env.CLOUDINARY_NAME);
console.log("CLOUDINARY_KEY:", process.env.CLOUDINARY_KEY ? 'Loaded' : 'Not Loaded');
console.log("CLOUDINARY_SECRET:", process.env.CLOUDINARY_SECRET ? 'Loaded' : 'Not Loaded');

const { app, server } = require("./app");
const configDatabase = require("./configs/database");
const PORT = process.env.PORT || 8888;
configDatabase();

server.listen(PORT, () => {
  console.log(`server is running at http://localhost:${PORT}`);
});
console.log("Server on port", PORT);
