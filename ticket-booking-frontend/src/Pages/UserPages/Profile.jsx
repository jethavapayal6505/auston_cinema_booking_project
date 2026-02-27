import { useEffect, useState } from "react";
import { User, Mail, Phone, Calendar, Save, Edit2 } from "lucide-react";
import { ApiService } from "../../Services/ApiService.js";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  const userId = JSON.parse(localStorage.getItem("authDetail-tickethub") || "{}")?.id;

  const getUserProfile = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      const response = await ApiService.get(`/users/${userId}`);
      const data = response.data;

      setUser(data);
      setFormData({
        name: data.name || "",
        email: data.email || "",
        memberSince: data.createdAt ? data.createdAt.split("T")[0] : "",
        phone: data.phone || "",
      });
    } catch (error) {
      console.error("Failed to load profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUserProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      await ApiService.put(`/users/update/${userId}`, formData);
      setUser({ ...user, ...formData });
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update profile. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-gray-400 text-lg">Loading profile...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-red-400 text-lg">Profile not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-800 text-gray-100 pb-12">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="bg-gray-800/60 backdrop-blur-md border border-gray-700 rounded-2xl shadow-xl p-6 md:p-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                <User className="text-blue-400" size={24} />
                Profile Information
              </h2>
              <p className="text-gray-400 mt-1">
                Manage your personal details and account information
              </p>
            </div>

            {isEditing ? (
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-md shadow-blue-500/20"
              >
                <Save size={18} />
                Save Changes
              </button>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 border border-blue-500/60 text-blue-400 hover:bg-blue-500/10 px-6 py-2.5 rounded-xl font-medium transition-colors"
              >
                <Edit2 size={18} />
                Edit Profile
              </button>
            )}
          </div>

          {/* Profile Avatar & Info */}
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg shadow-blue-500/30 mb-4">
              {user.name?.[0]?.toUpperCase() || "?"}
            </div>

            <h3 className="text-2xl font-semibold text-white">{user.name}</h3>
            <p className="text-gray-400 mt-1">{user.email}</p>

            <div className="flex flex-wrap gap-3 mt-4 justify-center">
              <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-blue-500/20 text-blue-300 border border-blue-500/30">
                {user.role || "User"}
              </span>
              <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-green-500/20 text-green-300 border border-green-500/30">
                Active
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-6 mb-10 bg-gray-700/40 rounded-xl p-6 border border-gray-600/50">
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{user.totalBookings ?? 0}</p>
              <p className="text-gray-400 mt-1 text-sm">Total Bookings</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-white">{user.cancelledBookings ?? 0}</p>
              <p className="text-gray-400 mt-1 text-sm">Cancelled</p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="flex items-center gap-2 text-gray-300 font-medium mb-2 text-sm">
                <User size={18} className="text-blue-400" />
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData?.name || ""}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 outline-none transition-all disabled:opacity-60"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-gray-300 font-medium mb-2 text-sm">
                <Mail size={18} className="text-blue-400" />
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData?.email || ""}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 outline-none transition-all disabled:opacity-60"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-gray-300 font-medium mb-2 text-sm">
                <Calendar size={18} className="text-blue-400" />
                Member Since
              </label>
              <input
                type="date"
                name="memberSince"
                value={formData?.memberSince || ""}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 outline-none transition-all disabled:opacity-60"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-gray-300 font-medium mb-2 text-sm">
                <Phone size={18} className="text-blue-400" />
                Mobile Number
              </label>
              <input
                type="tel"
                name="phone"
                value={formData?.phone || ""}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 outline-none transition-all disabled:opacity-60"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;