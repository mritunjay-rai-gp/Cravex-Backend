const express = require('express');
const router = express.Router();
const {adminPendingRecipes,approveRecipe,rejectRecipe}= require('../controllers/adminController');
router.get("/pending",adminPendingRecipes)
router.get("/approve/:id",approveRecipe)
router.get("/reject/:id",rejectRecipe);
module.exports = router;