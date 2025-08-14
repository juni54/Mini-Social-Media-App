import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

name: {
    type: String,
    required: true,
    minlength: 2, 
    
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/.+\@.+\..+/, "Please fill a valid email address"],
  },

  password: {
    type: String,
    required: true,
    minlength: 6,
  },


  profileImage: { 
    type: String,
    required: true,
    default: "" 
  }, 
  role: {
  type: String,
  enum: ["user", "admin"],
  default: "user",
},
friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "Mern1" }], 
  friendRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "Mern1" }],


  createdAt: {
    type: Date,
    default: () => {
      const now = new Date();
      // UTC+5 adjustment for Pakistan
      const pakistanTime = new Date(now.getTime() + 5 * 60 * 60 * 1000);
      
      return pakistanTime;
    },
  }
});

const User = mongoose.model("Mern1", userSchema);
export default User;
