import API from "./axios";

export const getParentProfile = async () => {
  const res = await API.get("/parents/profile");
  return res.data;
};

export const getMyChildren = async () => {
  const res = await API.get("/parents/children");
  return res.data;
};

export const linkChild = async (identifier) => {
  // identifier can be studentUniqueId (EDU-YYYY-XXXXX) or rollNumber
  const isUniqueId = /^EDU-\d{4}-\d+$/i.test(String(identifier).trim());
  const payload = isUniqueId
    ? { studentUniqueId: identifier.trim() }
    : { rollNumber: identifier.trim() };
  const res = await API.post("/parents/children/link", payload);
  return res.data;
};

export const payChildFee = async (studentId, payload) => {
  const res = await API.post(`/parents/children/${studentId}/fees/pay`, payload);
  return res.data;
};

export const unlinkChild = async (studentId) => {
  const res = await API.delete(`/parents/children/${studentId}`);
  return res.data;
};

export const getChildDashboard = async (studentId) => {
  const res = await API.get(`/parents/children/${studentId}/dashboard`);
  return res.data;
};

export const getChildAttendance = async (studentId, params = {}) => {
  const res = await API.get(`/parents/children/${studentId}/attendance`, { params });
  return res.data;
};

export const getChildFees = async (studentId) => {
  const res = await API.get(`/parents/children/${studentId}/fees`);
  return res.data;
};

export const getChildResults = async (studentId) => {
  const res = await API.get(`/parents/children/${studentId}/results`);
  return res.data;
};

export const getChildExams = async (studentId) => {
  const res = await API.get(`/parents/children/${studentId}/exams`);
  return res.data;
};

export const getChildAssignments = async (studentId) => {
  const res = await API.get(`/parents/children/${studentId}/assignments`);
  return res.data;
};

export const getParentNotifications = async () => {
  const res = await API.get("/parents/notifications");
  return res.data;
};

export const registerParent = async (payload) => {
  const res = await API.post("/parents/register", payload);
  return res.data;
};
