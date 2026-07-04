import { Outlet } from "react-router-dom";
import Sidebar from "../components/sidebar/AdminSidebar";

const AdminLayout = () => {
  return (
    <div className="flex bg-[#0F172A] text-white min-h-screen">

      <Sidebar />

      <main className="ml-72 flex-1 p-6">
        <Outlet />
      </main>

    </div>
  );
};

export default AdminLayout;