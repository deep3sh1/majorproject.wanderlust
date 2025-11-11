const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapasync.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingControllers = require("../controlers/listing.js");
const multer  = require('multer');
const { storage } = require("../../cloud-config");
const upload = multer({ storage });




// New listing form (static route first!)
router.get("/new", isLoggedIn, (req, res) => {
  res.render("listings/new.ejs", { newListing: {} });
});

// Edit form (static route first!)
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingControllers.renderEditForm));

// Routes that involve dynamic :id
router.route("/:id")
  .get(wrapAsync(listingControllers.showListing))
  .put(isLoggedIn, isOwner,upload.single('listing[image]'), validateListing,   wrapAsync(listingControllers.updateListing))
  .delete(isLoggedIn, isOwner, wrapAsync(listingControllers.deleteListing));

// Index and create
router.route("/")
  .get(wrapAsync(listingControllers.index))
  .post(
    isLoggedIn,
    upload.single('listing[image]'),  // ✅ Parse multipart/form-data first
    validateListing,                  // ✅ Now req.body is ready for validation
    wrapAsync(listingControllers.createListing)
  );
    
module.exports = router;
