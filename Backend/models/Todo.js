import mongoose from "mongoose";

const todoSchema = new mongoose.Schema({
  Do: {
    type: String,
    required: true,
    unique: true, // To prevent duplicates
  },
  done: { type: Boolean, default: false },
});

export default mongoose.model("Todo", todoSchema);
