import mongoose from "mongoose";


const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { 
      type: String, 
      enum: ["message", "like", "comment", "share"], 
      required: true 
    },
    // post: { type: mongoose.Schema.Types.ObjectId, ref: "Post" }, // for like, comment, share
    message: { type: String }, // optional custom message
   // read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Notification", notificationSchema);
