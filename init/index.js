const mongoose = require("mongoose");
const Listing = require("../models/listening.js");
const initData = require("./data.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
 .then(()=>{
    console.log("successfully completed")
}).catch((err)=>{
    console.log("error")
});


async function main(){
    await mongoose.connect(MONGO_URL);
    console.log("Connected to MongoDB");
};

const initDB = async() =>{
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj)=>({
        ...obj,
         owner:'6b2fada979f44976f1903678'
        }));
    await Listing.insertMany(initData.data);
    console.log("data was initialized")
}

initDB();