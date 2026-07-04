import API from "./axios";

export const loginUser = (payload) => API.post("/auth/login", payload);

export const getCurrentUser = () => API.get("/auth/me");

