// app.js
if (process.env.NODE_ENV != "production") {
  require('dotenv').config();
}
console.log(process.env.CLOUD_NAME);
console.log(process.env.CLOUD_API_KEY);
console.log(process.env.CLOUD_API_SECRET);

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapasync.js");
const ExpressError = require("./utils/expresserror.js");
const session = require("express-session");
const MongoStore = require('connect-mongo');
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("../models/user.js");

// Route imports
const listingRoutes = require("./route/listing.js");
const reviewRoutes = require("./route/reviews.js");
const userRoutes = require("./route/users.js");


const dbURL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";
const secret = process.env.SECRET || "mysupersecretstring";

// ----------------------
// DATABASE CONNECTION
// ----------------------
async function main() {
  await mongoose.connect(dbURL);
}
main()
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch(err => console.log("❌ DB connection error:", err));

// ----------------------
// APP & VIEW ENGINE SETUP
// ----------------------
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ----------------------
// MIDDLEWARE
// ----------------------
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));


const store = MongoStore.create({
  mongoUrl: dbURL,
  crypto: {
    secret: secret,
  },
  touchAfter: 24 * 3600,
});


store.on("error", () => {
  console.log("Error in Mongo session store");
});

// ----------------------
// SESSION & FLASH SETUP
// ----------------------
const sessionOptions = {
  store,
  secret: secret,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true
  }
};


app.use(session(sessionOptions));
app.use(flash());

// ----------------------
// PASSPORT CONFIGURATION
// ----------------------
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ----------------------
// GLOBAL VARIABLES FOR FLASH
// ----------------------
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// ----------------------
// ROOT ROUTE
// ---------------------
//-

app.get("/", (req, res) => {
  res.redirect("/listings");
});

// ----------------------
// ROUTES
// ----------------------
app.use("/", userRoutes);
app.use("/listings", listingRoutes);
app.use("/listings/:id/reviews", reviewRoutes);

// ----------------------
// 404 HANDLER (fixed for Node v22 / Express 5)
// ----------------------
app.all(/.*/, (req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

// ----------------------
// ERROR HANDLER
// ----------------------
app.use((err, req, res, next) => {
  const { statusCode = 500, message = "Something went wrong" } = err;
  res.status(statusCode).render("listings/error", { err });
});

// ----------------------
// SERVER START
// ----------------------
app.listen(8080, () => {
  console.log("🚀 Server is listening on port 8080");
});
