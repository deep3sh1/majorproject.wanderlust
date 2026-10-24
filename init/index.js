const mongoose = require("mongoose");
const initdata = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';

   
 main()
 .then(() =>{
    console.log("connected to db");
 }) 
.catch((err) =>{
    console.log(err);
});

 async function main() {
     await mongoose.connect(MONGO_URL);
 }

const initDB = async () => {
  await Listing.deleteMany({}); // Clear old listings

  initdata.data = initdata.data.map((obj) => ({
    ...obj,
    owner: "68f5fc77420941e0b2885331", // add the owner field
    geometry: obj.geometry || {
      type: "Point",
      coordinates: [77.2090, 28.6139],
    },
  }));

  await Listing.insertMany(initdata.data);
  console.log("Data was initialized!");
};

 initDB();