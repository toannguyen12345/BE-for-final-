const mongoose = require("mongoose");
const Mess = require("../models/Mess.model");
const account = require("../models/Account.js");
const userModel = require("../models/User.model.js");
const verifySocket = require("../middleware/socket.js");
const ObjectId = require("mongoose").Types.ObjectId;

let users = {};

function handleConnection(socket) {
  socket.emit("getId", socket.idUser);
  socket.emit("getIdAccount", socket.idAccount);
  users[socket.idAccount] = socket.id;
  console.log("Current users:", users);
  //lấy id của accountAdmin
  socket.on("getIdAdmin", async () => {
    try {
      const idAdmin = await account
        .findOne()
        .populate({ path: "roles", match: { roleName: "admin" } });
      console.log("admin", idAdmin._id);
      socket.emit("getIdAdmin", idAdmin._id);
    } catch (err) {
      console.error("Error getting admin id:", err);
    }
  });
  //lịch sử chat
  socket.on("getChatHistory", async (data) => {
    try {
      const { senderId, receiverId } = data;
      console.log("history:", senderId, "2", receiverId);
      const chatHistory = await Mess.find({
        $or: [
          { sender: senderId, receiver: receiverId },
          { sender: receiverId, receiver: senderId },
        ],
      })
        .sort({ timestamp: 1 })
        .exec();
      socket.emit("chatHistory", chatHistory);
    } catch (err) {
      console.error("Error fetching chat history:", err);
    }
  });
  // danh sách tất cả các người đã nhắn tin
  socket.on("getUserList", async (data) => {
    try {
      const { userId } = data;
      console.log("test", userId);
      const userObjectId = new ObjectId(userId); // Đảm bảo đang sử dụng ObjectId

      const users = await Mess.aggregate([
        {
          $match: {
            $or: [{ sender: userObjectId }, { receiver: userObjectId }],
          },
        },
        {
          $sort: { timestamp: -1 }, // Sắp xếp giảm dần theo timestamp
        },
        {
          $group: {
            // Nhóm mà không phân biệt sender và receiver
            _id: {
              firstUser: { $min: ["$sender", "$receiver"] },
              secondUser: { $max: ["$sender", "$receiver"] },
            },
            latestMessage: { $first: "$$ROOT" }, // Lấy tin nhắn đầu tiên sau khi sắp xếp
          },
        },
      ]);

      // Lấy thông tin chi tiết của sender từ các tài khoản
      const userDetails = await Promise.all(
        users.map(async (u) => {
          let temp = u.latestMessage.receiver;
          console.log("1", temp);
          if (u.latestMessage.receiver.toString() === userId.toString()) {
            temp = u.latestMessage.sender;
            console.log("2", temp);
          }
          const accountInfo = await account.findById(temp).populate("user");
          console.log("3", accountInfo);
          if (!accountInfo || !accountInfo.user) {
            return {
              ...u.latestMessage,
              senderName: "Know",
              senderEmail: "Know",
            };
          }
          return {
            ...u.latestMessage,
            senderName: accountInfo.user.userName || "Know",
            senderEmail: accountInfo.user.userEmail || "Know",
          };
        })
      );

      console.log("User details:", userDetails);
      socket.emit("userList", userDetails); // Gửi các tin nhắn mới nhất với thông tin người gửi chi tiết
    } catch (err) {
      console.error("Error fetching user list:", err);
    }
  });
  //chooseMess
  socket.on("postChooseMess", async (data) => {
    try {
      const { senderId, receiverId } = data;
      console.log("chooseMess:", senderId, "2", receiverId);
      const chatHistory = await Mess.find({
        $or: [
          { sender: senderId, receiver: receiverId },
          { sender: receiverId, receiver: senderId },
        ],
      })
        .sort({ timestamp: 1 })
        .exec();
      socket.emit("getChooseMess", chatHistory);
    } catch (err) {
      console.error("Error fetching chat history:", err);
    }
  });

  //gửi tin nhắn
  socket.on("sendDataClient", async function (data) {
    console.log("Received data:", data, "and sender:", socket.role);
    const message = new Mess({
      content: data.content,
      sender: data.id,
      receiver: data.to,
    });
    console.log("Users:", users);
    console.log("mess", message);
    if (users[data.to]) {
      console.log("Sending message to", data.to);
      socket.to(users[data.to]).emit("sendDataServer", message);
      await message.save();
    } else {
      console.log("User not connected, message saved to DB.");
      await message.save();
    }
  });
  socket.on("disconnect", () => {
    delete users[socket.idAccount];
    console.log(`User ${socket.idAccount} disconnected`);
  });
}
function initializeSocketServer(socketIo) {
  socketIo.use(verifySocket);
  socketIo.on("connection", handleConnection);
}

module.exports = {
  initializeSocketServer,
};
