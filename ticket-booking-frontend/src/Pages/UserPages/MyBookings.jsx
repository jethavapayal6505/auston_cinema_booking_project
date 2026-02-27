import { useEffect, useState } from "react";
import { Calendar, Clock, Ticket, Download, X } from "lucide-react";
import formatDate from "../../Helper/formatDate";
import getStatus from "../../Helper/getStatus";
import { ApiService } from "../../Services/ApiService";

const statusStyles = {
  UPCOMING: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
  LIVE: "bg-green-500/20 text-green-300 border border-green-500/30",
  COMPLETED: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
  CANCELLED: "bg-red-500/20 text-red-300 border border-red-500/30",
};

const CancelModal = ({ booking, onClose, onConfirm }) => {
  if (!booking) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-200 transition-colors"
        >
          <X size={24} />
        </button>

        <div className="flex justify-center mb-5">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center">
            <X size={40} className="text-red-400" />
          </div>
        </div>

        <h2 className="text-xl font-semibold text-white text-center mb-2">
          Cancel Booking
        </h2>
        <p className="text-gray-400 text-center text-sm mb-6">
          Are you sure you want to cancel this booking? This action cannot be undone.
        </p>

        <div className="flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-xl transition-colors font-medium"
          >
            Keep Booking
          </button>
          <button
            onClick={() => onConfirm(booking)}
            className="flex-1 py-3 px-4 bg-red-600 hover:bg-red-500 text-white rounded-xl transition-colors font-medium"
          >
            Cancel Booking
          </button>
        </div>
      </div>
    </div>
  );
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const user = JSON.parse(localStorage.getItem("authDetail-tickethub") || "{}");
  const userId = user?.id;

  const loadBookings = async () => {
    try {
      const response = await ApiService.get(`/tickets/list/${userId}`);

      const mapped = response.data.map((b) => ({
        id: b.id,
        eventName: b.event?.title || "Event",
        status: getStatus(b.event?.date, b.event?.time),
        date: formatDate(b.event?.date),
        time: b.event?.time || "N/A",
        tickets: b.seats?.join(", ") || "—",
        bookedOn: new Date(b.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      }));

      setBookings(mapped);
    } catch (err) {
      console.error("Failed to load bookings:", err);
    }
  };

  useEffect(() => {
    if (userId) loadBookings();
  }, [userId]);

  const handleDownload = async (booking) => {
    try {
      const response = await ApiService.postBlob("/tickets/export/excel", [booking]);

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `ticket-${booking.id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Failed to download ticket. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-800 text-gray-100 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white">My Bookings</h1>
          <p className="text-gray-400 mt-2">
            View and manage all your ticket bookings
          </p>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-12 text-center">
            <Ticket size={48} className="mx-auto text-gray-500 mb-4" />
            <h3 className="text-xl font-medium text-gray-300 mb-2">
              No bookings yet
            </h3>
            <p className="text-gray-500">
              When you book events, they will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-gray-800/60 backdrop-blur-sm border border-gray-700 rounded-2xl p-5 hover:border-gray-500 transition-all duration-200 flex flex-col"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-lg font-semibold text-white line-clamp-1">
                      {booking.eventName}
                    </h2>
                    <p className="text-xs text-gray-500 mt-1">
                      Booking ID: {booking.id}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium ${statusStyles[booking.status] || "bg-gray-700 text-gray-300"}`}
                  >
                    {booking.status}
                  </span>
                </div>

                <div className="space-y-3 mb-6 flex-grow">
                  <div className="flex items-center gap-3 bg-gray-700/40 rounded-lg p-3">
                    <Calendar size={18} className="text-blue-400" />
                    <div>
                      <p className="text-xs text-gray-400">Date</p>
                      <p className="text-sm text-white">{booking.date}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-gray-700/40 rounded-lg p-3">
                    <Clock size={18} className="text-blue-400" />
                    <div>
                      <p className="text-xs text-gray-400">Time</p>
                      <p className="text-sm text-white">{booking.time}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-gray-700/40 rounded-lg p-3">
                    <Ticket size={18} className="text-purple-400" />
                    <div>
                      <p className="text-xs text-gray-400">Seats</p>
                      <p className="text-sm text-white">
                        {booking.tickets} Seat(s)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 bg-gray-700/40 rounded-lg p-3">
                    <Calendar size={18} className="text-green-400 opacity-80" />
                    <div>
                      <p className="text-xs text-gray-400">Booked On</p>
                      <p className="text-sm text-white">{booking.bookedOn}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4 border-t border-gray-700/60">
                  <button
                    onClick={() => handleDownload(booking)}
                    className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-blue-600/90 hover:bg-blue-600 text-white rounded-xl transition-colors font-medium"
                  >
                    <Download size={18} />
                    Download Ticket
                  </button>

                  {booking.status === "UPCOMING" && (
                    <button
                      onClick={() => {
                        setSelectedBooking(booking);
                        setShowCancelModal(true);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-red-500/50 hover:bg-red-600 text-white rounded-xl transition-colors font-medium"
                    >
                      <X size={18} />
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cancel Confirmation Modal */}
        {showCancelModal && selectedBooking && (
          <CancelModal
            booking={selectedBooking}
            onClose={() => setShowCancelModal(false)}
            onConfirm={async (bookingToCancel) => {
              try {
                await ApiService.delete(`/tickets/delete/${bookingToCancel.id}`);
                setShowCancelModal(false);
                loadBookings();
              } catch (err) {
                console.error("Cancel failed:", err);
                alert("Failed to cancel booking. Please try again.");
              }
            }}
          />
        )}
      </div>
    </div>
  );
};

export default MyBookings;