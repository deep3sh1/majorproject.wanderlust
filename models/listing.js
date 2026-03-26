const mongoose = require("mongoose");
const Review = require("./reviews.js");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
  title: { type: String, required: true },
  description: String,
  image: {
    filename: {
      type: String,
    },
    url: {
      type: String,
      default : "https://unsplash.com/photos/white-and-red-house-near-lake-and-green-trees-during-daytime-RlQ29vvbU2Q",
      set: (v) => 
      v === "" ? "https://unsplash.com/photos/white-and-red-house-near-lake-and-green-trees-during-daytime-RlQ29vvbU2Q": v,
  },
    },
    
  price: Number,
  location: String,
  country: String,
  reviews: [{
    type: Schema.Types.ObjectId,
    ref: "Review",
  }],
  owner  : {
    type : Schema.Types.ObjectId,
    ref : "User",
  },
  geometry :{
    type: {
      type: String, 
      enum: ['Point'], 
      required: true
    },
    coordinates: {
      type: [Number],
      required: true
    }
  }
});

// Delete all reviews if listing is deleted
listingSchema.post("findOneAndDelete", async function(doc) {
  if (doc) {
    await Review.deleteMany({ _id: { $in: doc.reviews } });
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
