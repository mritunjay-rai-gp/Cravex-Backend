const Recipe = require("../models/recipeModel");
const User = require("../models/userModel");

module.exports.search = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.json({ recipes: [], users: [] });
    }

    const regex = new RegExp(q, "i"); // case-insensitive

    const recipes = await Recipe.find({
      title: regex,
      status: "approved",
    }).select("title image user");

    const users = await User.find({
      userName: regex,
    }).select("userName profilePic");

    res.json({ recipes, users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
