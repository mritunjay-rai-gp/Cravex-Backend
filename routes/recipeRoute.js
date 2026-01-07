const express = require("express");
const router = express.Router();
const upload = require('../middlewares/upload')
const {auth} = require('../middlewares/auth');
const {addRecipe, getApprovedRecipes, toggleLike, addComment , getRecipeByid, getFavouriteRecipes, getMyRecipes, updateRecipe, deleteRecipe, rateRecipe, deleteComment } = require('../controllers/recipeController');
router.post("/add",auth,upload.single("image"),addRecipe);
router.post("/like/:id",auth,toggleLike);
router.post("/comment/:id",auth,addComment)
router.get("/approved",getApprovedRecipes);
router.get("/favourites/me",auth,getFavouriteRecipes);
router.get("/my-recipes",auth,getMyRecipes);
router.get("/:id",getRecipeByid);
router.put("/edit/:id", auth, upload.single("image"), updateRecipe);
router.delete("/delete/:id", auth, deleteRecipe);
router.delete(
  "/comment/:recipeId/:commentId",
  auth,
  deleteComment
);
router.post("/rate/:id", auth, rateRecipe);

module.exports = router;