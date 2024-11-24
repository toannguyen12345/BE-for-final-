const jwt = require("jsonwebtoken");

const verifyScoket = (socket, next) => {
  const token = socket.handshake.query.token;
  console.log("toke", token);
  if (!token) {
    return next(new Error("No token provided."));
  }
  jwt.verify(token, process.env.SECRET_KEY, function (err, decoded) {
    if (err) {
      return next(new Error("Unauthorized:", err));
    }
    socket.userId = decoded.id;
    console.log(decoded.id);
    next();
  });
};
module.exports = verifyScoket;
