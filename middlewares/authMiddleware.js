const jwt = require("jsonwebtoken");
const MESSAGE = require("../constants/messages");
const STATUS = require("../constants/statusCodes");

module.exports = function (req, res, next) {
  const token = req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    return res
      .status(STATUS.UNAUTHORIZED)
      .json({ message: MESSAGE.UNAUTHORIZED });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};
