import { Navigate } from "react-router-dom";

const StudentProtectedRoute = ({
  children,
}) => {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  if (
    !user ||
    user.role !== "student"
  ) {
    return (
      <Navigate to="/student/login" />
    );
  }

  return children;
};

export default StudentProtectedRoute;