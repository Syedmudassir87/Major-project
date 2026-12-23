const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/review.js");
const { reviewSchema }= require("../Schema.js");
const Listing = require("../models/listening.js");

const validateReview = (req, res, next) => {
    console.log("BODY:", req.body);
    let { error } = reviewSchema.validate(req.body || {});
    if (error) {
        console.log("JOI ERROR:", error.details);
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(errMsg, 400);
    } else {
        next();
    }
};

//Reviews
//Post Review Route

router.post("/", 
    validateReview,
    wrapAsync( async(req, res) =>{
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    req.flash("success", "New Review Created");
    res.redirect(`/listings/${listing._id}`);
  })
);


//Review Delete Route
router.delete("/:reviewId" ,
    wrapAsync(async(req,res)=>{
        let { id , reviewId} = req.params;
        await Listing.findByIdAndUpdate(id,{$pull :{reviews:reviewId}});
        await Review.findByIdAndDelete(reviewId);
        req.flash("success", "Review Deleted");
        res.redirect(`/listings/${id}`);
    }
));

module.exports = router;