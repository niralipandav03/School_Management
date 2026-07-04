import { Navigate } from "react-router-dom";

const TeacherProtectedRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  if (!user || user.role !== "teacher") {
    return <Navigate to="/teacher/login" />;
  }

  return children;
};

export default TeacherProtectedRoute;