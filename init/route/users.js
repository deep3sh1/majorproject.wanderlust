const express = require("express");
const router = express.Router();
const passport = require("passport");
const wrapAsync = require("../utils/wrapasync");
const { saveRedirectUrl } = require("../middleware");
const usersController = require("../controlers/users.js"); // ✅ controller import

// Signup routes
router.get("/signup", usersController.renderSignupForm);
router.post("/signup", wrapAsync(usersController.signup));

// Login routes
router.get("/login", usersController.renderLoginForm);
router.post(
  "/login",
  saveRedirectUrl,
  passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }),
  usersController.login
);

// Logout route
router.get("/logout", usersController.logout);

module.exports = router;
