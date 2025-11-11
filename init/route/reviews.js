const express = require("express");
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/wrapasync");
const { isLoggedIn, isReviewAuthor, validateReview } = require("../middleware");
const reviewsControllers = require("../controlers/reviews"); // make sure folder name is correct

// Create review
router.post(
  "/",
  isLoggedIn,
  validateReview,
  wrapAsync(reviewsControllers.createReview)
);

// Delete review
router.delete(
  "/:reviewId",
  isLoggedIn,
  isReviewAuthor,
  wrapAsync(reviewsControllers.deleteReview)
);




module.exports = router;
