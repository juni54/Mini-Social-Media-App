import express from "express";
import { createPost} from "../controllers/postController.js";
import upload from "../middleware/cloudinaryMiddleware.js";
import { protect } from "../middleware/jwtMiddleware.js";


const postRoutes = express.Router();

postRoutes.post("/post", protect,upload.single("imageUrl"), createPost);  


export default postRoutes;