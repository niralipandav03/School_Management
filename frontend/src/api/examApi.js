import API from "./axios";

export const getExams = async () => {
  const response = await API.get("/exams");
  return response.data;
};

export const addExam = async (payload) => {
  const response = await API.post("/exams", payload);
  return response.data;
};

export const updateExam = async (id, payload) => {
  const response = await API.put(`/exams/${id}`, payload);
  return response.data;
};

export const deleteExam = async (id) => {
  const response = await API.delete(`/exams/${id}`);
  return response.data;
};

