import { useEffect, useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  Clock,
  Users,
  IndianRupee,
  X
} from "lucide-react";

import { ApiService } from "../../Services/ApiService";

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    capacity: 100,
    price: 0
  });

  /* ---------------- LOAD EVENTS ---------------- */
  const loadEvents = async () => {
    const res = await ApiService.post("/events/list", {
      isAdminEvent: true,
      isEventPage: true
    });
    setEvents(res.data.events);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  /* ---------------- FORM VALIDATION ---------------- */
  const validateForm = () => {
    let newErrors = {};

    if (!formData.title.trim()) newErrors.title = "Movie title is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (!formData.date) newErrors.date = "Movie date is required";
    if (!formData.time) newErrors.time = "Movie time is required";
    if (formData.capacity <= 0) newErrors.capacity = "Capacity must be greater than 0";
    if (formData.price < 0) newErrors.price = "Price cannot be negative";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /* ---------------- MODAL HANDLERS ---------------- */
  const openAddModal = () => {
    setEditingEvent(null);
    setErrors({});
    setFormData({ title: "", description: "", date: "", time: "", capacity: 100, price: 0 });
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    setErrors({});
    setFormData(event);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    if (editingEvent) {
      await ApiService.put(`/events/${editingEvent.id}`, formData);
    } else {
      await ApiService.post("/events", formData);
    }

    setShowModal(false);
    loadEvents();
  };

  const handleDelete = async (id) => {
    await ApiService.delete(`/events/${id}`);
    loadEvents();
  };

  const toggleStatus = async (event) => {
    await ApiService.put(`/events/${event.id}`, { active: !event.active });
    loadEvents();
  };

  /* ---------------- UI ---------------- */
  return (
    <div 
      className="min-h-screen p-8"
      style={{
        //background: 'radial-gradient(circle at 30% 20%, #ff9a9e 0%, #fad0c4 30%, #fad0c4 50%, #a1c4fd 70%, #c2e9fb 100%)',
        // You can also try these alternatives:
        // background: 'radial-gradient(circle at center, #ff6b6b, #feca57, #48dbfb, #5f27cd, #c56cf0)',
        // background: 'radial-gradient(circle at 20% 30%, #f093fb, #6dd5ed, #a1c4fd, #c2e9fb, #ff9ff3)',
        background: 'radial-gradient(circle at 20% 30%, #473ec6, #4d3278, #381c67, #9d4bea, #ae3fbc)',
      }}
    >
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white drop-shadow-lg">Manage Movie</h1>
          <p className="text-white/80 mt-1">Create and manage your Movie</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-6 py-3 rounded-full hover:bg-white/30 transition shadow-lg"
        >
          <Plus size={20} /> Add Movie
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.map((event) => {
          const progress = ((parseInt(event.bookingCount || 0) / event.capacity) * 100).toFixed(1);

          return (
            <div
              key={event.id}
              className="bg-white/15 backdrop-blur-lg p-6 rounded-3xl shadow-xl border border-white/20 text-white"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="font-bold text-lg">{event.title}</h2>
                  <span className={`text-xs px-2 py-1 rounded-full mt-1 inline-block ${event.active ? "bg-green-500/30" : "bg-red-500/30"}`}>
                    {event.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="flex gap-3">
                  <Pencil onClick={() => openEditModal(event)} className="cursor-pointer hover:text-orange-300" size={20} />
                  <Trash2 onClick={() => handleDelete(event.id)} className="cursor-pointer hover:text-red-300" size={20} />
                </div>
              </div>

              <p className="text-white/80 mt-3 line-clamp-3">{event.description}</p>

              {/* Info Chips */}
              <div className="grid grid-cols-2 gap-3 mt-4">
                <div className="flex items-center gap-2 bg-white/10 p-3 rounded-2xl backdrop-blur-sm">
                  <Calendar size={16} /> {event.date.split("T")[0]}
                </div>
                <div className="flex items-center gap-2 bg-white/10 p-3 rounded-2xl backdrop-blur-sm">
                  <Clock size={16} /> {event.time}
                </div>
                <div className="flex items-center gap-2 bg-white/10 p-3 rounded-2xl backdrop-blur-sm">
                  <Users size={16} /> {event.bookingCount || 0} / {event.capacity}
                </div>
                <div className="flex items-center gap-2 bg-white/10 p-3 rounded-2xl backdrop-blur-sm">
                  <IndianRupee size={16} /> {event.price}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-5">
                <div className="flex justify-between text-sm mb-1">
                  <span>Bookings</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-orange-400 rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex justify-between items-center mt-5">
                <span className="text-white/90">Status</span>
                <button
                  onClick={() => toggleStatus(event)}
                  className={`w-14 h-7 rounded-full relative transition-all ${event.active ? "bg-orange-500" : "bg-gray-500"}`}
                >
                  <div
                    className={`w-5 h-5 bg-white rounded-full absolute top-1 transition-transform ${event.active ? "translate-x-7" : "translate-x-1"}`}
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white/95 backdrop-blur-xl p-8 rounded-3xl w-full max-w-lg relative shadow-2xl border border-white/30">
            <X
              className="absolute top-5 right-5 cursor-pointer text-gray-700 hover:text-black"
              size={24}
              onClick={() => setShowModal(false)}
            />

            <h2 className="text-2xl font-bold mb-6 text-gray-900">
              {editingEvent ? "Edit Movie" : "Add New Movie"}
            </h2>

            <div className="space-y-5">
              <div>
                <label className="block text-gray-700 mb-1 font-medium">Movie Title</label>
                <input
                  placeholder="Enter event title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full p-3 bg-gray-100/80 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-gray-700 mb-1 font-medium">Description</label>
                <input
                  placeholder="Event description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-3 bg-gray-100/80 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1 font-medium">Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-3 bg-gray-100/80 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                  {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
                </div>
                <div>
                  <label className="block text-gray-700 mb-1 font-medium">Time</label>
                  <input
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="w-full p-3 bg-gray-100/80 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                  {errors.time && <p className="text-red-500 text-sm mt-1">{errors.time}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-1 font-medium">Capacity</label>
                  <input
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-100/80 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                  {errors.capacity && <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>}
                </div>
                <div>
                  <label className="block text-gray-700 mb-1 font-medium">Price (₹)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full p-3 bg-gray-100/80 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                  {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
                </div>
              </div>

              <div className="flex justify-end gap-4 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-8 py-3 bg-gray-200 text-gray-800 rounded-full hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-8 py-3 bg-orange-500 text-white rounded-full hover:bg-orange-600 transition shadow-md"
                >
                  Save Movie
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;