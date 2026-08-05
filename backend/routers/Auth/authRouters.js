//? 🔵 Required Modules
const express = require("express");
const router = express.Router();

const {
  requestRegisterCodeController,
  setRegisterPasswordController,
  verifyRegisterCodeController,
} = require("../../controllers/Auth/registerController");
const loginController = require("../../controllers/Auth/loginController");
const { requestLoginCodeController, verifyLoginCodeController } = loginController;
const authTokenMid = require("../../middlewares/authTokenMid");
const userDetailsController = require("../../controllers/Auth/userDetailsController");
const logoutController = require("../../controllers/Auth/logoutController");
const {
  loginLimiter,
  otpRequestLimiter,
  otpVerifyLimiter,
} = require("../../middlewares/rateLimitMid");

//* 🟢 Auth Routes
router.post("/register", otpRequestLimiter, requestRegisterCodeController);
router.post("/register/request-code", otpRequestLimiter, requestRegisterCodeController);
router.post("/register/verify-code", otpVerifyLimiter, verifyRegisterCodeController);
router.post("/register/set-password", loginLimiter, setRegisterPasswordController);
router.post("/login", loginLimiter, loginController);
router.post("/login/request-code", otpRequestLimiter, requestLoginCodeController);
router.post("/login/verify-code", otpVerifyLimiter, verifyLoginCodeController);
router.get("/user-details", authTokenMid, userDetailsController);
router.post("/logout", logoutController);

//? 🔵 Export Router
module.exports = router;
