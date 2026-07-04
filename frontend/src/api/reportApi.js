import API from "./axios";

export const getStudentReports = async () => {
  const response = await API.get("/reports/students");
  return response.data;
};

export const getAttendanceReport = async (params = {}) => {
  const response = await API.get("/reports/attendance", { params });
  return response.data;
};

export const getFeeReport = async () => {
  const response = await API.get("/reports/fees");
  return response.data;
};

