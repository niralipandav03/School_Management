import API from "./axios";

export const getTeacherDashboard = async () => {
  const response = await API.get("/teachers/dashboard");
  return response.data;
};

export const getTeacherClassStudents = async (params = {}) => {
  const response = await API.get("/teachers/students", { params });
  return response.data;
};

export const getClasses = async () => {
  const response = await API.get("/classes");
  return response.data;
};

export const getTeacherAssignments = async () => {
  const response = await API.get("/teachers/assignments");
  return response.data;
};

export const uploadTeacherAssignment = async (payload) => {
  const response = await API.post("/teachers/assignments", payload);
  return response.data;
};

export const addTeacherMarks = async (payload) => {
  const response = await API.post("/teachers/marks", payload);
  return response.data;
};

export const markTeacherAttendance = async (payload) => {
  const response = await API.post("/teachers/attendance", payload);
  return response.data;
};

export const manageTeacherTimetable = async (payload) => {
  const response = await API.post("/teachers/timetable", payload);
  return response.data;
};

export const getTeacherTimetable = async (params = {}) => {
  const response = await API.get("/teachers/timetable", { params });
  return response.data;
};

export const getTeacherNotifications = async () => {
  const response = await API.get("/teachers/notifications");
  return response.data;
};

export const sendTeacherNotification = async (payload) => {
  const response = await API.post("/teachers/notifications", payload);
  return response.data;
};
