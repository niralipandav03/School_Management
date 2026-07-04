import { NavLink } from "react-router-dom";
import {
  FaHome,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaCog,
} from "react-icons/fa";

const AdminSidebar = () => {
  return (
    <div className="w-72 h-screen fixed left-0 top-0 bg-[#1E293B] border-r border-slate-700 text-white p-5">

      <h1 className="text-3xl font-bold text-indigo-400 mb-10">
        EduAdmin
      </h1>

      <div className="flex flex-col gap-3">

        <NavLink
          to="/"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-indigo-500/20 hover:text-indigo-400"
        >
          <FaHome />
          Dashboard
        </NavLink>

        <NavLink
          to="/students"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-indigo-500/20 hover:text-indigo-400"
        >
          <FaUserGraduate />
          Students
        </NavLink>

        <NavLink
          to="/teachers"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-indigo-500/20 hover:text-indigo-400"
        >
          <FaChalkboardTeacher />
          Teachers
        </NavLink>

        <NavLink
          to="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-indigo-500/20 hover:text-indigo-400"
        >
          <FaCog />
          Settings
        </NavLink>

      </div>

    </div>
  );
};

export default AdminSidebar;