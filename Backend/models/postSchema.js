import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Mern1",
    required: true,
  },
  content: {
    type: String,
    required: true,
    maxlength: 1000,
  },
  imageUrl: {
    type: String, // Cloudinary ya koi URL
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Mern1",
    },
  ],
  comments: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "Mern1" },
      comment: { type: String },
      createdAt: { type: Date, default: Date.now },
    },
  ],
}, { timestamps: true });

const Post = mongoose.model("Post", postSchema);

export default Post;
