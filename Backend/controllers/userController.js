import User from "../models/userSchema.js";
import cloudinary from "../utils/cloudinary.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";


// 🟢 Signup controller (Without JWT)
export const signupUser = async (req, res) => {
  try {
    const { name, email, password } = req.body; // role & message removed
    const file = req.file;

    if (!file) return res.status(400).json({ error: "Bhai Image is required" });

    const hashedPassword = await bcrypt.hash(password, 10);

    let resourceType = file.mimetype.startsWith("image/") ? "image" : "raw";
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "mern1",
          resource_type: resourceType,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      );
      uploadStream.end(file.buffer);
    });
const role = adminEmails.includes(email) ? "admin" : "user";
    const user = new User({
      name,
      email,
      password: hashedPassword,
      profileImage: result.secure_url,
      role,
    });

    await user.save();
    console.log(req.body);

    res.status(201).json({
      message: "Signup successful. Please login to continue.",
    });
  } catch (error) {
  console.error(error.message);

  // Mongoose Validation Error
  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed",
      errors: Object.values(error.errors).map((err) => err.message),
    });
  }

  // Email Already Exists Error
  if (error.code === 11000 && error.keyValue.email) {
    return res.status(400).json({
      message: "Email already exists",
      email: error.keyValue.email,
    });
  }

  // General Duplicate Key Error (other unique fields)
  if (error.code === 11000) {
    return res.status(400).json({
      message: "Duplicate field value entered",
      field: Object.keys(error.keyValue)[0],
      value: error.keyValue[Object.keys(error.keyValue)[0]],
    });
  }

  // Any other server error
  res.status(500).json({
    message: "Signup failed due to server error",
  });
}

};

const adminEmails = process.env.ADMIN_EMAILS.split(",");
// 🟡 Login controller
export const loginUser = async (req, res) => {
  try {
    
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });
let role = "user";
  if (adminEmails.includes(email)) {
    role = "admin";
  }
    // ✅ JWT with role
    const token = jwt.sign(
      { userId: user._id, role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        //  secure: false,     // ✅ localhost pe use karo
        //   sameSite: "lax",   // ✅ ya "strict"
        maxAge: 86400000,
      })
      .status(200)
      .json({ message: "Login successful", role});
  } catch (error) {
    console.error(error);

    // ✅ Mongoose Validation Error
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Validation failed",
        errors: Object.values(error.errors).map((err) => err.message),
      });
    }

    // ✅ Mongoose Cast Error (e.g., invalid ObjectId)
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid ID format" });
    }

    // ✅ Any other server error
    res.status(500).json({
      message: "Login failed due to server error",
    });
  }
};

// Admin dashboard controller
export const getAdminDashboard = (req, res) => {
  // Yahan req.user me JWT se role aur userId available honge
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied: Admins only" });
  }
  // Admin specific data send karo
  res.json({ message: "Welcome to Admin Dashboard", adminId: req.user.id });
};

// User profile controller
export const getUserData = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId).select("-password"); // password na bheje

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({success: true, message: "User profile data", user });
  } catch (error) {
    console.log("Error in getUserData:", error);
    res.status(500).json({ message: "Failed to fetch profile", error });
  }
};

// 🔴 Logout controller
export const logoutUser = (req, res) => {
  res
    .clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    })
    .status(200)
    .json({ message: "Logout successful" });
};


export const getAllUsersExceptCurrent = async (req, res) => {
  try {
    const users = await User.find({ _id: { $ne: req.user.id } }).select(
      "_id name email profileImage"
    );
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};