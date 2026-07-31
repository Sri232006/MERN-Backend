const jwt = require("jsonwebtoken");
const { JWT_EXPIRES_IN } = require("../config/constants");

/**
 * Sign a JWT token for a given user payload.
 */
const signToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
};

/**
 * Verify a JWT token and return the decoded payload.
 */
const verifyToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET);
};

/**
 * Attach a JWT as an HTTP-only cookie and return the token string.
 */
const sendTokenCookie = (res, token) => {
  const options = {
    expires: new Date(
      Date.now() + Number(process.env.JWT_COOKIE_EXPIRES_IN || 7) * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };
  res.cookie("jwt", token, options);
};

module.exports = { signToken, verifyToken, sendTokenCookie };
