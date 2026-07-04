import API from "./axios";

export const getStudents = (params = {}) => API.get("/students", { params });
export const getClasses  = ()            => API.get("/classes");
export const addStudent = (data) => API.post("/students", data);
export const updateStudent = (id, data) => API.put(`/students/${id}`, data);
export const deleteStudent = (id) => API.delete(`/students/${id}`);

export const getStudentDashboard = () => API.get("/students/dashboard");
export const getMyAttendance = (params = {}) => API.get("/students/attendance", { params });
export const getMyResults = () => API.get("/students/results");
export const getMyFees = () => API.get("/students/fees");
export const getMyTimetable = () => API.get("/students/timetable");
export const getMyNotifications = () => API.get("/students/notifications");
export const getMyAssignments = () => API.get("/students/assignments");
export const getStudentProfile = () => API.get("/students/profile");
export const payFeeOnline = (data) => API.post("/fees/online-payment", data);
