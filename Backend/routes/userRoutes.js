import express from "express";

// Middleware
import upload from "../middleware/cloudinaryMiddleware.js";
import { protect } from "../middleware/jwtMiddleware.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
 //import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken.js";
 import {signupValidator, loginValidator} from "../middleware/expressValidator.js";

// Controllers
import { 
  signupUser, 
  loginUser, 
  logoutUser, 
  getAdminDashboard,
  getUserData,
  getAllUsersExceptCurrent,
} from "../controllers/userController.js";





const userRoutes = express.Router();

  //Public routes
userRoutes.post("/signup",  upload.single("profileImage"), signupValidator, signupUser);
userRoutes.post("/login", loginValidator, loginUser);
userRoutes.get("/logout", logoutUser);

//Protected routes
// userRoutes.get("/profile", verifyFirebaseToken, (req, res) => {
//   res.json({ message: `CodeVida, ${req.user.email}` });
// });

//Protected Routes
userRoutes.get("/admin", protect, authorizeRoles("admin"), getAdminDashboard);
userRoutes.get("/me", protect, getUserData);
userRoutes.get("/all", protect, getAllUsersExceptCurrent);

//userRoutes.get("/feed", protect, getUserFeed);

export default userRoutes;
