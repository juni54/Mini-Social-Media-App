// backend/controllers/feedController.js
import Post from "../models/postSchema.js";
import Mern1 from "../models/userSchema.js";

export const getFeed = async (req, res) => {
  try {
    const userId = req.user.id;
    // get user's friends ids
    const user = await Mern1.findById(userId).select("friends");
    const ids = [userId, ...(user.friends || [])]; // include own posts + friends
    // fetch posts by these authors, newest first
    const posts = await Post.find({ author: { $in: ids } })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("author", "name profileImage");

    res.json({ posts });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
