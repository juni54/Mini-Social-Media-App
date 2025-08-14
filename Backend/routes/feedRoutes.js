
import express from "express";
import { getFeed } from "../controllers/feedController.js";
import { protect } from "../middleware/jwtMiddleware.js";

const feedRoutes = express.Router();

feedRoutes.get("/feed", protect, getFeed); // GET /feed

export default feedRoutes;
