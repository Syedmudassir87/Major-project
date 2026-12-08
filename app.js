const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./models/listening.js");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-Mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema}= require("./views/schema.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
app.use(methodOverride("_method"));

main()
 .then(()=>{
    console.log("successfully completed")
}).catch((err)=>{
    console.log("error")
});

async function main(){
    await mongoose.connect(MONGO_URL);
};

app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.urlencoded({extended:true}));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname,"public")));

app.get("/",(req,res) => {
    res.send("hey mudassir")
});


//Index route
app.get("/listings", async(req,res)=>{
    const allListings = await Listing.find({});
    res.render("listings/index.ejs",{allListings})
});

//New route
app.get("/listings/new", async(req,res)=>{
    res.render("listings/new.ejs")
});

//Show route
app.get("/listings/:id", async(req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/show.ejs", {listing})
});

//Create route
app.post("/listings", wrapAsync(async(req,res,next)=>{
    if(!req.body.listing){
        throw new ExpressError("Invalid Listing Data", 400);
    }
    let result = listingSchema.validate(req.body);
    if(result.error){
        throw new ExpressError(result.error.details[0].message, 400);
    }
    console.log(result);
    const newListing = new Listing(req.body.listing);
    await newListing.save();
    res.redirect("/listings")
})
);

//Edit route
app.get("/listings/:id/edit", wrapAsync(async(req,res)=>{
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/edit.ejs",{listing})
}));

//Update route
app.put("/listings/:id", wrapAsync(async(req,res,next)=>{
     if(!req.body.listing){
        throw new ExpressError("Invalid Listing Data", 400);
    }
     let {id} = req.params;
     await Listing.findByIdAndUpdate(id,{...req.body.listing});
     res.redirect(`/listings/${id}`)
}));

app.delete("/listings/:id", wrapAsync(async(req,res,next)=>{
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings")
}));


app.all("/{*splat}",(req,res,next)=>{
    next(new ExpressError("Page not found", 404))
});

app.use((err,req,res,next)=>{
    let {statusCode = 500 , message = "Something went wrong"} = err;
    res.status(statusCode).render("error.ejs",{message});
});

app.listen(8080,()=>{
    console.log("server is started")
})