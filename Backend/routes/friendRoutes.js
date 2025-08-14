import express from 'express';
import {
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
  getFriends,
  getFriendRequests,
  getPeopleYouMayKnow,
} from "../controllers/friendController.js";

import { protect } from "../middleware/jwtMiddleware.js";

const friendRoutes = express.Router();

friendRoutes.post("/send/:id", protect, sendFriendRequest);      // send friend request to :id
friendRoutes.post("/accept/:id", protect, acceptFriendRequest);  // accept request from :id
friendRoutes.post("/reject/:id", protect, rejectFriendRequest);  // reject request from :id
friendRoutes.delete("/remove/:id", protect, removeFriend);       // remove friend :id

friendRoutes.get("/", protect, getFriends);         // GET /friends -> list of friends
friendRoutes.get("/requests", protect, getFriendRequests); // GET /friends/requests -> pending
friendRoutes.get('/suggestions', protect, getPeopleYouMayKnow);

export default friendRoutes;