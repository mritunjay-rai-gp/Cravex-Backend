const bcrypt=require('bcrypt');
const jwt = require('jsonwebtoken')
const mailSender= require('../utils/mailSender')
const userModel = require('../models/userModel')
const cookieParser=require('cookie-parser')
const {generateToken}= require('../utils/generateToken')
const Recipe = require('../models/recipeModel');
const Notification = require('../models/notificationModel')
module.exports.registerUser= async function (req,res) {
    try{
        let{userName,email,password}= req.body;
        let user = await userModel.findOne({email: email})
        userName = userName.toLowerCase();
        if (!/^[a-z0-9_.]{5,20}$/.test(userName)){
            return res.status(400).json({message:"Invalid username format"});
        }
        const otp= Math.floor(100000+ Math.random()*900000).toString();
        if (user) return res.status(401).send('User Already exist ')
        bcrypt.genSalt(10,function(err,salt){
            if (err) return res.send(err.message);

           
            bcrypt.hash(password,salt,async(err,hash)=>{
                if (err) return res.send(err.message);
                
                let user= await userModel.create({
                    userName,
                    email,
                    password:hash,
                    otp,
                    otpExpires: Date.now()+5*60*1000
                });
                await mailSender(
                  user.email,
                  "Verify your CraveX account 🔐",
                  `
                  <div style="font-family:Arial;padding:20px">
                    <h2>Welcome to CraveX 🍽️</h2>
                    <p>Your OTP for account verification is:</p>
                    <h1 style="background:#ffb996;padding:10px;width:130px;text-align:center">
                      ${otp}
                    </h1>
                    <p>This OTP will expire in <b>5 minutes</b>.</p>
                    <p>Happy Cooking 👨‍🍳<br/><b>CraveX Team</b></p>
                  </div>
                  `
                );

                return res.status(201).json({message:"OTP send to email", userId:user._id});
            
            });

            });
            
    } catch(err){
        res.status(500).json({ error: err.message});
    } 
};
module.exports.loginUser = async function(req,res){
    try{
        let {email,password}= req.body
        let user = await userModel.findOne({email: email})
        if(!user) return res.send("Email or password is not connected")
        if(!user.isVerified){
            return res.status(401).json({message:"Please verify your email first"});
        }
        bcrypt.compare(password,user.password,(err,result)=>{
          if (result){
            let token = generateToken(user);
            res.cookie("token",token,{httpOnly:true});
            return res.status(200).json({message:"Login successfully",token,user});
          }
          else{
            return res.status(400).json({message:"Email and password is incorrect"});
              }
        });

    
       }catch(err){
         res.status(500).json({message:err.message});
       }
     
};
module.exports.logoutUser= async function (req,res){
    res.cookie("token","");
    res.redirect("/")
};
module.exports.verifyOtp = async function (req,res){
    try{
        const {userId, otp}= req.body;
        const user = await userModel.findById(userId);
        if(!user) return res.status(400).json({message:"User not found"});
        if(user.otp!== otp||user.otpExpires<Date.now()){
            return res.status(400).json({message:"Invalid or expire ootp"});
        }
        user.otp = undefined;
        user.otpExpires=undefined;
        user.isVerified=true;
        await user.save();
        return res.status(200).json({message:"Otp verified"});

    }catch (err){
        res.status(500).json({error:err.message});
    }
};
module.exports.getUserProfile = async (req, res) => {
  try {
    const { userName } = req.params;
    
    const user = await userModel.findOne({ userName })
      .select("-password")
      // .populate("followers", "_id")
      // .populate("following", "_id")
      .populate("followers","userName profilePic")
      .populate("following","userName profilePic")

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const recipes = await Recipe.find({
      user: user._id,
      status: "approved"
    }).populate("user", "userName")
      .populate("comments.user")
      .lean()
      
      
    const recipesWithRating = recipes.map((recipes) => {
      const total = recipes.ratings?.reduce((sum, rate) => sum + rate.value, 0) || 0;
      const count = recipes.ratings?.length || 0;

    return {
      ...recipes,
      avgRating: count ? total / count : 0,
      ratingCount: count,
    };
    });
    res.json({
      user: {
        _id: user._id,
        fullName: user.fullName,
        userName: user.userName,
        bio: user.bio,
        profilePic: user.profilePic,
        followerIds: user.followers.map(f => f._id),
        followingIds: user.following.map(f => f._id),
        followers: user.followers,
        following: user.following,
        followersCount: user.followers.length,
        followingCount: user.following.length
      },
      recipeCount: recipes.length,
      recipes : recipesWithRating,
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports.toggleFollow = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.userId;

    if (!currentUserId) {
      return res.status(401).json({ message: "Login required" });
    }

    if (targetUserId === currentUserId) {
      return res.status(400).json({ message: "Cannot follow yourself" });
    }

    const targetUser = await userModel.findById(targetUserId);
    const currentUser = await userModel.findById(currentUserId);

    if (!targetUser || !currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // ✅ FIXED comparison
    const isFollowing = targetUser.followers.some(
      (id) => id.toString() === currentUserId.toString()
    );

    if (isFollowing) {
      targetUser.followers.pull(currentUserId);
      currentUser.following.pull(targetUserId);
    } else {
      targetUser.followers.push(currentUserId);
      currentUser.following.push(targetUserId);

      await Notification.create({
        receiver: targetUserId,
        sender: currentUserId,
        type: "follow",
      });
    }

    await targetUser.save();
    await currentUser.save();

    res.json({
      following: !isFollowing,
      followersCount: targetUser.followers.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};



module.exports.getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select("-password");

    const recipesCount = await Recipe.countDocuments({
      user: req.userId
    });

    res.json({
      user,
      recipeCount: recipesCount
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports.editProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { fullName, bio } = req.body;

    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (bio) updateData.bio = bio;

    if (req.file) {
      updateData.profilePic = req.file.path;
    }

    const user = await userModel.findByIdAndUpdate(
      userId,
      updateData,
      { new: true }
    ).select("-password");

    res.json({
      message: "Profile updated",
      user,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
