import { Outlet } from "react-router-dom";
import SideBar from "../Pages/AdminPages/SideBar";

const AdminLayout = () => {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar - FIXED, NO SCROLL */}
      <SideBar />

      {/* Main Content - ONLY THIS SCROLLS */}
      <div className="flex-1 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
