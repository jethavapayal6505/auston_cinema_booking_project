import { Bell, LogOut } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("authDetail-tickethub") || "{}");
  const firstName = user?.name?.split(" ")?.[0] || "User";

  const navClass = ({ isActive }) =>
    isActive
      ? "text-blue-400 border-b-2 border-blue-400 pb-1 font-medium"
      : "text-gray-300 hover:text-blue-300 transition-colors";

  const handleLogout = () => {
    localStorage.removeItem("authDetail-tickethub");
    navigate("/Login");
  };

  return (
    <header className="w-full bg-gradient-to-b from-gray-900 to-gray-900 border-b border-gray-800/60 shadow-xl backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top bar - Logo + Greeting + Actions */}
        <div className="flex items-center justify-between py-4">
          {/* Left - Logo + Name */}
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              {/* If you have logo.svg, keep it, otherwise use text */}
              <span className="text-white font-bold text-2xl tracking-tight">
                AC
              </span>
              {/* <img src="/logo.svg" alt="Auston Cinema" className="h-8 w-auto" /> */}
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">
                AUSTON CINEMA
              </h1>
              <p className="text-sm text-gray-400 mt-0.5">Hi, {firstName}!</p>
            </div>
          </div>

          {/* Right - Notification + Logout */}
          <div className="flex items-center gap-4">
            <button className="p-2 rounded-full hover:bg-gray-800/60 transition-colors">
              <Bell className="w-5 h-5 text-gray-300 hover:text-blue-300 transition-colors" />
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-2 bg-gray-800/70 hover:bg-gray-700/70 border border-gray-700 rounded-full text-gray-200 hover:text-white transition-all duration-200"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="pb-4">
          <ul className="flex items-center gap-8 text-sm font-medium">
            <NavLink to="/user/Dashboard" className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/user/my-bookings" className={navClass}>
              My Bookings
            </NavLink>
            <NavLink to="/user/events" className={navClass}>
              Movie
            </NavLink>
            <NavLink to="/user/profile" className={navClass}>
              Profile
            </NavLink>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;