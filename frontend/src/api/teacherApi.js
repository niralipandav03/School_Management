import API from "./axios";

export const getTeachers = async () => {
  const response = await API.get("/teachers");
  return response.data;
};

export const addTeacher = async (payload) => {
  const response = await API.post("/teachers", payload);
  return response.data;
};

export const updateTeacher = async (id, payload) => {
  const response = await API.put(`/teachers/${id}`, payload);
  return response.data;
};

export const deleteTeacher = async (id) => {
  const response = await API.delete(`/teachers/${id}`);
  return response.data;
};
