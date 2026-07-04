import API from "./axios";

export const getCourses = async () => {
  const response = await API.get("/courses");
  return response.data;
};

export const addCourse = async (payload) => {
  const response = await API.post("/courses", payload);
  return response.data;
};

export const updateCourse = async (id, payload) => {
  const response = await API.put(`/courses/${id}`, payload);
  return response.data;
};

export const deleteCourse = async (id) => {
  const response = await API.delete(`/courses/${id}`);
  return response.data;
};

