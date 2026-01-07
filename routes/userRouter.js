const express = require('express')
const router = express.Router()
const {registerUser,loginUser,logoutUser,verifyOtp,getUserProfile,getMyProfile,toggleFollow,editProfile} = require('../controllers/authController')
const {auth} = require('../middlewares/auth');
const upload = require('../middlewares/upload');
router.post("/register",registerUser)
router.post("/loginUser",loginUser)
router.post("/logoutUser",logoutUser)
router.post("/verifyOtp",verifyOtp)
router.get("/me/profile",auth,getMyProfile)
router.post("/follow/:id",auth,toggleFollow)
router.get("/:userName",getUserProfile)
router.put("/edit-profile",auth,upload.single("profilePic"),editProfile)
module.exports = router;