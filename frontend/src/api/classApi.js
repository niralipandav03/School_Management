import API from "./axios";

export const getClasses = () => API.get("/classes");
export const addClass = (payload) => API.post("/classes", payload);
export const updateClass = (id, payload) => API.put(`/classes/${id}`, payload);
export const deleteClass = (id) => API.delete(`/classes/${id}`);
export const addSection = (classId, payload) => API.post(`/classes/${classId}/sections`, payload);
export const removeSection = (classId, sectionId) => API.delete(`/classes/${classId}/sections/${sectionId}`);
