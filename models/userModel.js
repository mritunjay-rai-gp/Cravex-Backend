const mongoose = require('mongoose')
const userSchema = mongoose.Schema({
    userName: {
        type:String,
        required : true,
        unique : true,
        lowercase: true,
        trim: true,
        match: /^[a-z0-9_.]{5,20}$/
    },
    fullName:{
        type: String,
        trim: true,
        default: "",
    },
    email: {
        type : String,
        required: true,
        unique: true
    },
    password: {
        type : String,
        required : true
    },
    otp: String,
    otpExpires:Date,
    isVerified: {
        type:Boolean,
        default: false
    },
    followers: [{
        type : mongoose.Schema.Types.ObjectId,
        ref: "User"
    }],
    following: [{
        type : mongoose.Schema.Types.ObjectId,
        ref: "User"        
    }],
    bio: {
        type : String,
        default: ""
    },
    profilePic:{
        type: String,
        default: "default.png"
    }
},{timestamps : true});
module.exports= mongoose.model('User',userSchema);