// src/api/axiosConfig.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3007/api",
  withCredentials: true, // Cookies allow
});

// JSON request helper
export const postJSON = (url, data) => {
  return api.post(url, data, {
    headers: { "Content-Type": "application/json" },
  });
};

// FormData request helper (file upload etc.)
export const postFormData = (url, formData) => {
  return api.post(url, formData, {
    // "Content-Type" mat do, Axios khud set karega
  });
};

// Create Post helper (FormData)
export const createPost = (formData) => {
  return postFormData("/user/post", formData);
};

export const getJSON = (url) => {
  return api.get(url, {
    headers: { "Accept": "application/json" },
  });
};

export const getUserFeed = () => {
  return api.get("/page/feed", {
    headers: { "Accept": "application/json" },
  });
};

export const logoutUser = () => {
  return api.get("/logout");  // backend /logout route call karega jo cookie clear karega
};

export default api;
