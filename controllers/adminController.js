const Recipe = require('../models/recipeModel');
const mailSender = require('../utils/mailSender')
module.exports.adminPendingRecipes = async (req,res)=>{
    const recipes = await Recipe.find({status:"pending"});
    res.render('admin/pending',{recipes});
}
module.exports.approveRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    ).populate("user"); // ✅ IMPORTANT

    if (!recipe) {
      return res.status(404).send("Recipe not found");
    }

    await mailSender(
      recipe.user.email,
      "🎉 Your recipe is approved!",
      `
        <h2>Congratulations ${recipe.user.userName} 🎉</h2>
        <p>Your recipe <b>${recipe.title}</b> has been approved and is now live on CraveX.</p>
        <br/>
        <p>Keep cooking amazing dishes! 👨‍🍳<br/><b>CraveX Team</b></p>
      `
    );

    res.redirect("/admin/pending");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error approving recipe");
  }
};
module.exports.rejectRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { status: "rejected" },
      { new: true }
    ).populate("user");

    await mailSender(
      recipe.user.email,
      "❌ Your recipe was rejected",
      `
        <h2>Hello ${recipe.user.userName}</h2>
        <p>Your recipe <b>${recipe.title}</b> was not approved this time.</p>
        <p>You can improve it and resubmit.</p>
        <br/>
        <p>— CraveX Team</p>
      `
    );

    res.redirect("/admin/pending");
  } catch (err) {
    res.status(500).send("Error rejecting recipe");
  }
};
