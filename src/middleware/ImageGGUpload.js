const multer = require("multer");

// Cấu hình nơi lưu trữ và cách lưu trữ ảnh
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });


module.exports = upload;
