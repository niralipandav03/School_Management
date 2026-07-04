import API from "./axios";

export const getAttendanceStats = async () => {
  const response = await API.get("/attendance/stats");
  return response.data;
};

export const getDailyAttendance = async (params = {}) => {
  const response = await API.get("/attendance/daily", { params });
  return response.data;
};

export const markAttendance = async (payload) => {
  const response = await API.post("/attendance", payload);
  return response.data;
};

export const getStudentMonthlyAttendance = async (studentIdOrRoll, params = {}) => {
  const response = await API.get(`/attendance/monthly/${studentIdOrRoll}`, { params });
  return response.data;
};

