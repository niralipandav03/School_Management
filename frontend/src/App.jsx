import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import ProtectedRoute from "./components/routes/ProtectedRoute";
import RoleLayout from "./layouts/RoleLayout";

// Auth pages
import Landing from "./pages/auth/Landing";
import UnifiedLogin from "./pages/auth/UnifiedLogin";
import UnifiedRegister from "./pages/auth/UnifiedRegister";
import AdminLogin from "./pages/auth/AdminLogin";

// Admin panel
import Dashboard from "./pages/dashboard/Dashboard";
import Students from "./pages/students/Students";
import Teachers from "./pages/teachers/Teachers";
import Classes from "./pages/classes/Classes";
import Courses from "./pages/courses/Courses";
import Attendance from "./pages/attendance/Attendance";
import Exams from "./pages/exams/Exams";
import Fees from "./pages/fees/Fees";
import Reports from "./pages/reports/Reports";
import Settings from "./pages/settings/Settings";
import AdminNotifications from "./pages/admin/AdminNotifications";

// Teacher panel
import TeacherDashboard from "./pages/dashboard/TeacherDashboard";
import TeacherClasses from "./pages/teacher/TeacherClasses";
import TeacherAssignments from "./pages/teacher/TeacherAssignments";
import TeacherResults from "./pages/teacher/TeacherResults";
import TeacherTimetable from "./pages/teacher/TeacherTimetable";
import TeacherNotifications from "./pages/teacher/TeacherNotifications";

// Student panel
import StudentDashboard from "./pages/students/Dashboard";
import StudentResult from "./pages/students/StudentResult";
import StudentTimetable from "./pages/students/StudentTimetable";
import StudentNotifications from "./pages/students/StudentNotification";
import StudentExams from "./pages/students/StudentExams";
import StudentAssignments from "./pages/students/StudentAssignments";


// Parent panel
import ParentDashboard from "./pages/parent/ParentDashboard";
import ParentChildren from "./pages/parent/ParentChildren";
import ParentAttendance from "./pages/parent/ParentAttendance";
import ParentResults from "./pages/parent/ParentResults";
import ParentFees from "./pages/parent/ParentFees";
import ParentExams from "./pages/parent/ParentExams";
import ParentAssignments from "./pages/parent/ParentAssignments";
import ParentNotifications from "./pages/parent/ParentNotifications";

function App() {
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{ duration: 2500 }} />

      <Routes>
        {/* ── Landing ── */}
        <Route path="/" element={<Landing />} />

        {/* ── Auth routes ── */}
        <Route path="/login"    element={<UnifiedLogin />} />
        <Route path="/register" element={<UnifiedRegister />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        {/* Legacy redirects for old role-specific URLs */}
        <Route path="/teacher/login"    element={<Navigate to="/login?role=teacher"        replace />} />
        <Route path="/teacher/register" element={<Navigate to="/register?role=teacher"     replace />} />
        <Route path="/student/login"    element={<Navigate to="/login?role=student"        replace />} />
        <Route path="/student/register" element={<Navigate to="/register?role=student"     replace />} />
        <Route path="/parent/login"     element={<Navigate to="/login?role=parent"         replace />} />
        <Route path="/parent/register"  element={<Navigate to="/register?role=parent"      replace />} />

        {/* ══ ADMIN panel ══ */}
        <Route element={<ProtectedRoute roles={["admin"]} />}>
          <Route path="/admin" element={<RoleLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="teachers" element={<Teachers />} />
            <Route path="classes" element={<Classes />} />
            <Route path="courses" element={<Courses />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="exams" element={<Exams />} />
            <Route path="fees" element={<Fees />} />
            <Route path="reports" element={<Reports />} />
            <Route path="notifications" element={<AdminNotifications />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Route>

        {/* ══ TEACHER panel ══ */}
        <Route element={<ProtectedRoute roles={["teacher"]} />}>
          <Route path="/teacher" element={<RoleLayout />}>
            <Route index element={<Navigate to="/teacher/dashboard" replace />} />
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="classes" element={<TeacherClasses />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="assignments" element={<TeacherAssignments />} />
            <Route path="exams" element={<Exams />} />
            <Route path="results" element={<TeacherResults />} />
            <Route path="timetable" element={<TeacherTimetable />} />
            <Route path="notifications" element={<TeacherNotifications />} />
          </Route>
        </Route>

        {/* ══ STUDENT panel ══ */}
        <Route element={<ProtectedRoute roles={["student"]} />}>
          <Route path="/student" element={<RoleLayout />}>
            <Route index element={<Navigate to="/student/dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="results" element={<StudentResult />} />
            <Route path="fees" element={<Fees />} />
            <Route path="timetable" element={<StudentTimetable />} />
            <Route path="exams" element={<StudentExams />} />
            <Route path="assignments" element={<StudentAssignments />} />
            <Route path="notifications" element={<StudentNotifications />} />
          </Route>
        </Route>

        {/* ══ PARENT panel ══ */}
        <Route element={<ProtectedRoute roles={["parent"]} />}>
          <Route path="/parent" element={<RoleLayout />}>
            <Route index element={<Navigate to="/parent/dashboard" replace />} />
            <Route path="dashboard" element={<ParentDashboard />} />
            <Route path="children" element={<ParentChildren />} />
            <Route path="attendance" element={<ParentAttendance />} />
            <Route path="results" element={<ParentResults />} />
            <Route path="fees" element={<ParentFees />} />
            <Route path="exams" element={<ParentExams />} />
            <Route path="assignments" element={<ParentAssignments />} />
            <Route path="notifications" element={<ParentNotifications />} />
          </Route>
        </Route>

        {/* 404 → landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
