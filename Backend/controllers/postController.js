import Post from "../models/postSchema.js";

// Create new post
export const createPost = async (req, res) => {
  try {
    const { content, imageUrl } = req.body;
    const userId = req.user.id;  // JWT middleware se

    if (!content) {
      return res.status(400).json({ message: "Content is required" });
    }

    const post = new Post({
      author: userId,
      content,
      imageUrl,
    });

    await post.save();

    res.status(201).json({ message: "Post created", post });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all posts of logged-in user (ya feed)
// export const getUserPosts = async (req, res) => {
//   try {
//     const userId = req.user.id;

//     const posts = await Post.find({ author: userId }).sort({ createdAt: -1 });

//     res.json({ posts });
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Server error" });
//   }
// };
