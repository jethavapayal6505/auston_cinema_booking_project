import { useState, useEffect } from "react";
import { Calendar, Clock, Users, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

import BookingModal from "../../Components/BookingModal.jsx";
import getStatus from "../../Helper/getStatus.js";
import { ApiService } from "../../Services/ApiService.js";

// ──────────────────────────────────────────────
// Stat Card (large horizontal style)
function StatCard({ icon: Icon, iconBg, title, value, tag, progress = null }) {
  return (
    <div className="flex-1 bg-gray-700/40 backdrop-blur-sm rounded-2xl p-6 min-w-[320px] border border-gray-600/50">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 ${iconBg} rounded-xl flex items-center justify-center text-white shadow-md`}>
          <Icon size={24} />
        </div>
        {tag && (
          <span className="px-3 py-1 bg-gray-800/70 text-purple-300 text-xs font-medium rounded-full border border-purple-500/30">
            {tag}
          </span>
        )}
      </div>

      <p className="text-gray-400 text-sm mb-1">{title}</p>
      <p className="text-4xl font-bold text-white">{value}</p>

      {progress !== null && (
        <div className="mt-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1.5">
            <span>Availability</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ──────────────────────────────────────────────
// Event Card
function EventCard({ event, onBook }) {
  const booked = Number(event.bookingCount) || 0;
  const total = Number(event.capacity) || 100;
  const bookedPercent = (booked / total) * 100;
  const availablePercent = 100 - bookedPercent;

  return (
    <div className="bg-gray-800/40 backdrop-blur-sm rounded-2xl border border-gray-700/60 overflow-hidden hover:border-gray-500/80 transition-all duration-200 flex flex-col h-full">
      <div className="p-5 flex-grow">
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">
          {event.title}
        </h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {event.description || "No description provided"}
        </p>

        <div className="space-y-2.5 text-sm text-gray-300 mb-5">
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gray-400" />
            <span>{event.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock size={16} className="text-gray-400" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users size={16} className="text-gray-400" />
            <span>
              {booked}/{total} booked
            </span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs text-gray-400 mb-1.5">
            <span>Availability</span>
            <span className="font-medium">{Math.round(availablePercent)}%</span>
          </div>
          <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full"
              style={{ width: `${availablePercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="px-5 py-4 border-t border-gray-700/50 bg-gray-900/30 flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-400">Price</p>
          <p className="text-2xl font-bold text-white">₹{event.price}</p>
        </div>
        <button
          onClick={() => onBook(event)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors"
        >
          Book Now
        </button>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// Main Dashboard Component
export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("authDetail-tickethub") || "{}");
  const firstName = user?.name?.split(" ")?.[0] || "User";

  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({
    bookings: 0,
    available: 0,
  });
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const loadDashboard = async () => {
    try {
      const res = await ApiService.post("/events/list", {});

      let upcomingCount = 0;
      let liveCount = 0;

      const formattedEvents = (res.data.events || []).map((event) => {
        const date = new Date(event.date);
        const formattedDate = date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });

        const status = getStatus(event.date, event.time);
        if (status === "UPCOMING") upcomingCount++;
        if (status === "LIVE") liveCount++;

        return { ...event, date: formattedDate };
      });

      setEvents(formattedEvents.slice(0, 3));

      setStats({
        bookings: res.data.totalBookings || 0,
        available: upcomingCount + liveCount,
      });
    } catch (err) {
      console.error("Failed to load dashboard:", err);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleBookClick = (event) => {
    setSelectedEvent(event);
    setModalOpen(true);
  };

  const handleBookingConfirm = async (bookingData) => {
    try {
      const payload = {
        eventId: bookingData.id,
        userId: user.id,
        price: bookingData.total,
        noOfTickets: bookingData.ticketCount,
        seats: bookingData.seats,
      };

      const response = await ApiService.post("/tickets/add", payload);
      alert(response?.description || "Booking successful!");
      setModalOpen(false);
      loadDashboard();
    } catch (err) {
      alert("Booking failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-800 text-white">
      {/* Header would be in layout / parent component */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Greeting */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold">
            Good day, {firstName}!
          </h1>
          <p className="text-gray-400 mt-2">
            Here's what's happening with your bookings
          </p>
        </div>

        {/* Stats – horizontal large cards */}
        <div className="flex flex-col md:flex-row gap-6 mb-12 overflow-x-auto pb-2">
          <StatCard
            icon={Users}
            iconBg="bg-blue-600"
            title="Total Bookings"
            value={stats.bookings}
            progress={85} // you can calculate real value if you have data
          />

          <StatCard
            icon={Users}
            iconBg="bg-blue-600"
            title="Available Movie"
            value={stats.available}
            tag="Upcoming and Live"
            progress={92} // example – replace with real logic if needed
          />
        </div>

        {/* Popular Events Section */}
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Popular Movie</h2>
          <button
            onClick={() => navigate("/user/events")}
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 font-medium"
          >
            View All <ArrowRight size={18} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              No upcoming Movie available
            </div>
          ) : (
            events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onBook={handleBookClick}
              />
            ))
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {modalOpen && selectedEvent && (
        <BookingModal
          event={selectedEvent}
          isOpen={modalOpen}
          onConfirm={handleBookingConfirm}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}