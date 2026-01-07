const Recipe = require("../models/recipeModel")
const User = require("../models/userModel")
const Notification = require("../models/notificationModel");
const mailSender = require("../utils/mailSender")
module.exports.addRecipe = async (req,res)=> {
    try{
        console.log(req.body);
        console.log(req.file);
        
        
        const recipe = await Recipe.create({
            user: req.userId,
            title: req.body.title,
            desc: req.body.desc,
            image: req.file.path,
            ingredients: JSON.parse(req.body.ingredients),
            steps: JSON.parse(req.body.steps)
        });
        res.status(201).json({message:"Recipe submitted for approval",recipe});
        const user = await User.findById(req.userId);

        await mailSender(
          user.email,
          "Recipe submitted for approval 🍽️",
          `
          <h2>Hello ${user.userName} 👋</h2>
          <p> Thank you for choosing CraveX </>
          <p>Your recipe <b>${recipe.title}</b> has been submitted for approval.</p>
          <br/>
          <p>Happy Cooking 👨‍🍳<br/><b>CraveX Team</b></p>
          `
        );

    } catch(err){
        console.log("ERROR",err)
        res.status(500).json({error:err.message});
    }
};
module.exports.getApprovedRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ status: "approved" })
      .populate("user", "userName")
      .populate("comments.user","userName profilePic")
      .lean(); 

    const recipesWithRating = recipes.map((recipe) => {
      const ratings = recipe.ratings || [];

      const ratingCount = ratings.length;
      const avgRating =
        ratingCount > 0
          ? ratings.reduce((sum, r) => sum + r.value, 0) / ratingCount
          : 0;

      return {
        ...recipe,
        avgRating: Number(avgRating),  
        ratingCount,                    
      };
    });

    res.json(recipesWithRating);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports.toggleLike = async(req,res)=>{
    try{
        const recipe = await Recipe.findById(req.params.id);
        if(!recipe) return res.status(404).json({message: "Recipe not found"});
        const userId = req.userId;
        const isLiked = recipe.likedBy.includes(userId);
        if (!isLiked) {
          recipe.likedBy.push(req.userId);

          // 🔔 LIKE NOTIFICATION
          if (recipe.user.toString() !== req.userId) {
            await Notification.create({
              receiver: recipe.user,
              sender: req.userId,
              type: "like",
              recipe: recipe._id,
            });
          }
        } else {
          recipe.likedBy.pull(req.userId);
        }
        
        await recipe.save();
        res.json({
            liked: !isLiked,
            likesCount: recipe.likedBy.length,
            likedBy: recipe.likedBy 
        });
    } catch (err){
        res.status(500).json({error:err.message});
    }
};
module.exports.addComment = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const newComment = {
      user: req.userId,
      text: req.body.text
    };

    recipe.comments.push(newComment);
    if (recipe.user.toString() !== req.userId) {
       await Notification.create({
         receiver: recipe.user,
         sender: req.userId,
         type: "comment",
         recipe: recipe._id,
         commentText: req.body.text,
        });
    }
    await recipe.save();

    await recipe.populate({
      path: "comments.user",
      select: "userName profilePic"
    });
    res.json(recipe.comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports.getRecipeByid = async (req,res)=>{
    try{
        const recipe = await Recipe.findById(req.params.id).populate("user","userName");
                                                            
        if (!recipe){
            return res.status(404).json({message:"Recipe not found"});
        }
        res.json(recipe);
    } catch (err){
        res.status(500).json({error: err.message});
    }
};
module.exports.getFavouriteRecipes = async (req,res)=>{
    try{
        const userId = req.userId;
        const recipes = await Recipe.find({
            likedBy: userId,
            status: "approved"
        }).populate("user","userName")
          .populate("comments.user")
          .lean();
          const recipesWithRating = recipes.map(r => {
            const total = r.ratings?.reduce((sum, rate) => sum + rate.value, 0) || 0;
            const count = r.ratings?.length || 0;

          return {
            ...r,
            avgRating: count ? total / count : 0,
            ratingCount: count,
          };
         });
        res.json(recipesWithRating);
    } catch (err){
        res.status(500).json({error:err.message});
    }
};
module.exports.getMyRecipes = async (req,res)=>{
    try{
        const recipes = await Recipe.find({
            user: req.userId
        }).sort({createdAt: -1})
          .populate("user","userName")
          .populate("comments.user")
          .lean();
        const recipesWithRating = recipes.map(r => {
          const total = r.ratings?.reduce((sum, rate) => sum + rate.value, 0) || 0;
          const count = r.ratings?.length || 0;

          return {
            ...r,
            avgRating: count ? total / count : 0,
            ratingCount: count,
          };
        });
        res.json(recipesWithRating);
    }catch(err){
        res.status(500).json({error:err.message});
    }
};
module.exports.updateRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe)
      return res.status(404).json({ message: "Recipe not found" });

    if (recipe.user.toString() !== req.userId)
      return res.status(403).json({ message: "Not authorized" });

    recipe.title = req.body.title || recipe.title;
    recipe.desc = req.body.desc || recipe.desc;
    recipe.ingredients = req.body.ingredients
          ? JSON.parse(req.body.ingredients)
          : recipe.ingredients;
    recipe.steps = req.body.steps 
          ? JSON.parse(req.body.steps)
          : recipe.steps;

    if (req.file) {
      recipe.image = req.file.path;
    }

    await recipe.save();
    res.json({ message: "Recipe updated successfully", recipe });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports.deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe)
      return res.status(404).json({ message: "Recipe not found" });

    if (recipe.user.toString() !== req.userId)
      return res.status(403).json({ message: "Not authorized" });

    await recipe.deleteOne();
    res.json({ message: "Recipe deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports.rateRecipe = async (req, res) => {
  try {
    const { value } = req.body; // 1–5
    const recipe = await Recipe.findById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const existingRating = recipe.ratings.find(
      (r) => r.user.toString() === req.userId
    );

    if (existingRating) {
      // update rating
      existingRating.value = value;
    } else {
      // add new rating
      recipe.ratings.push({
        user: req.userId,
        value,
      });
    }

    await recipe.save();

    const avgRating =
      recipe.ratings.reduce((sum, r) => sum + r.value, 0) /
      recipe.ratings.length;

    res.json({
      avgRating: Number(avgRating),
      ratingsCount: recipe.ratings,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
module.exports.deleteComment = async (req, res) => {
  try {
    const { recipeId, commentId } = req.params;

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const commentIndex = recipe.comments.findIndex(
      (c) => c._id.toString() === commentId
    );

    if (commentIndex === -1) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const comment = recipe.comments[commentIndex];

    // auth check
    if (
      comment.user.toString() !== req.userId &&
      recipe.user.toString() !== req.userId
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // remove comment safely
    recipe.comments.splice(commentIndex, 1);
    await recipe.save();

    await recipe.populate("comments.user", "userName");

    res.json(recipe.comments);
  } catch (err) {
    console.error("Delete comment error:", err);
    res.status(500).json({ error: err.message });
  }
};
