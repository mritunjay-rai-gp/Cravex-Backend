const mongoose = require("mongoose");
const recipeSchema = new mongoose.Schema({
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    title: {type:String, required: true},
    desc: {type:String, required: true},
    image: {type:String, required: true},
    ingredients: [String],
    steps: [String],
    status:{
        type: String,
        enum: ["pending","approved"],
        default: "pending"
    },
    likedBy:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    comments:[{
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        },
        text: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    ratings: [
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    value: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
  },
],

},{timestamps:true});
module.exports = mongoose.model("Recipe",recipeSchema);