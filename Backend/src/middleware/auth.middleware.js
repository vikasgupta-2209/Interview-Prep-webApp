const jwt = require("jsonwebtoken");
const TokenBlackList = require("../models/blacklist.model");

async function authUser(req, res, next) {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Token not provided.",
      });
    }

    const isTokenBlacklisted = await TokenBlackList.findOne({ token });

    if (isTokenBlacklisted) {
      return res.status(401).json({
        message: "Invalid Token",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    req.user = decoded;

    return next();
  } catch (err) {
    console.error("authUser error:", err.message);

    if (err.name === "JsonWebTokenError" ||
        err.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Invalid or expired token",
      });
    }

    return res.status(500).json({
      message: "Authentication failed",
    });
  }
}

module.exports={authUser}