// src/api/friendService.js
import api from "./axiosConfig"; // default export api instance

export const sendFriendRequest = (id) => api.post(`/friends/send/${id}`);
export const acceptFriendRequest = (id) => api.post(`/friends/accept/${id}`);
export const rejectFriendRequest = (id) => api.post(`/friends/reject/${id}`);
export const removeFriend = (id) => api.delete(`/friends/remove/${id}`);
export const getFriends = () => api.get("/friends");
export const getFriendRequests = () => api.get("/friends/requests");
export const getPeopleYouMayKnow = () => api.get("/friends/suggestions");
export const getFeed = () => api.get("page/feed");
