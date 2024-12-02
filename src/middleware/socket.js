const jwt = require("jsonwebtoken");

const verifyScoket = (socket, next) => {
  const { idUser, idAccount, role, sender } = socket.handshake.query;
  console.log("middleware", idUser, idAccount, role, sender);
  socket.idUser = idUser;
  socket.idAccount = idAccount;
  socket.role = role;
  socket.sender = sender;

  next();
};
module.exports = verifyScoket;
