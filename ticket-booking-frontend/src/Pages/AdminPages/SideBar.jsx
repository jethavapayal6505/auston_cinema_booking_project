import { NavLink, useNavigate } from "react-router-dom";
import { LayoutDashboard, Calendar, Ticket, LogOut } from "lucide-react";

const SideBar = () => {
  const navigate = useNavigate();
  
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    { name: "Bookings", icon: Calendar, path: "/admin/bookings" },
    { name: "Events", icon: Ticket, path: "/admin/events" },
  ];

  const handleLogoutConfirm = () => {
    localStorage.removeItem('authDetail-tickethub');
    navigate("/login");
  };

  return (
    <>
      <aside 
        className="w-72 h-screen flex flex-col shadow-2xl backdrop-blur-sm"
        style={{
          //background: 'radial-gradient(circle at 35% 25%, #6b45a4 0%, #8959dd 20%, #c026d3 40%, #db2777 60%, #6c182a 80%, #a53c5a 100%)',
                // Darker alternatives to try:
              //background: 'radial-gradient(circle at center, #393688, #7435d9, #ab45b4, #c33b74, #a63838)',
                 background: 'radial-gradient(circle at 20% 30%, #302c6f, #6336a6, #6b45ae, #a855f7, #bd50cc)',
            
        }}
      >
        {/* Top Profile Section */}
        <div className="p-5 border-b border-white/20">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center text-white font-bold text-xl backdrop-blur-sm">
              <img src="/logo.svg" alt="Logo" className="w-10 h-10" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white drop-shadow-md">Admin Panel</h2>
              <p className="text-sm text-white/80">Admin User</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-5 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-base transition-all backdrop-blur-sm ${
                  isActive
                    ? "bg-white/25 text-white font-semibold shadow-md"
                    : "text-white/80 hover:bg-white/15"
                }`
              }
            >
              <item.icon size={20} className="text-white" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout Button */}
        <div className="p-5">
          <button 
            className="cursor-pointer w-full flex items-center justify-center gap-2 py-3 rounded-full bg-white/20 text-white hover:bg-white/30 transition backdrop-blur-sm shadow-md"
            onClick={handleLogoutConfirm}
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default SideBar;