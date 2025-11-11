const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const reviewSchema = new mongoose.Schema({
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true,
    trim: true
  },
  author: {
  type: Schema.Types.ObjectId,  // ✅ Types instead of Type
  ref: "User",                  // make sure your User model is capitalized consistently
},

});

module.exports = mongoose.model("Review", reviewSchema);
