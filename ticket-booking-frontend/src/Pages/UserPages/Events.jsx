import { useState, useEffect } from "react";
import { Calendar, Clock, Users } from "lucide-react";
import BookingModal from "../../Components/BookingModal.jsx";
import getStatus from "../../Helper/getStatus.js";
import { ApiService } from "../../Services/ApiService.js";

const Events = () => {
  const user = JSON.parse(localStorage.getItem("authDetail-tickethub") || "{}");
  const userId = user?.id;

  const [events, setEvents] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const loadEvents = async () => {
    try {
      const res = await ApiService.post("/events/list", {});

      const formattedData = res.data.events.map((event) => {
        const date = new Date(event.date);
        const formatted = date.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        });

        const status = getStatus(event.date, event.time);

        return {
          ...event,
          date: formatted,
          status,
        };
      });

      setEvents(formattedData);
    } catch (err) {
      console.error("Failed to load Movie:", err);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleBooking = async (data) => {
    try {
      const payload = {
        eventId: data.id,
        userId,
        price: data.total,
        noOfTickets: data.ticketCount,
        seats: data.seats,
      };

      const response = await ApiService.post("/tickets/add", payload);
      alert(response?.description || "Booking successful!");
      setOpen(false);
      loadEvents(); // refresh list
    } catch (err) {
      alert("Booking failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white">All Movie</h1>
          <p className="text-gray-400 mt-2">
            Discover and book upcoming Movie
          </p>
        </div>

        {/* Events Grid */}
        {events.length === 0 ? (
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-12 text-center">
            <Calendar size={48} className="mx-auto text-gray-500 mb-4" />
            <h3 className="text-xl font-medium text-gray-300 mb-2">
              No Movie available
            </h3>
            <p className="text-gray-500">
              Check back later for new Movie.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => {
              const booked = Number(event.bookingCount) || 0;
              const capacity = Number(event.capacity) || 100;
              const availablePercent = 100 - (booked / capacity) * 100;

              return (
                <div
                  key={event.id}
                  className="bg-gray-800/60 backdrop-blur-sm border border-gray-700 rounded-2xl p-6 hover:border-gray-500 transition-all duration-200 flex flex-col h-full"
                >
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-xl font-semibold text-white line-clamp-2">
                        {event.title}
                      </h3>

                      {event.status === "LIVE" && (
                        <span className="px-3 py-1 bg-green-500/20 text-green-300 text-xs font-medium rounded-full border border-green-500/30">
                          LIVE
                        </span>
                      )}
                    </div>

                    <p className="text-gray-400 text-sm mb-6 line-clamp-3">
                      {event.description || "No description available"}
                    </p>

                    <div className="space-y-3 text-sm mb-6">
                      <div className="flex items-center gap-3">
                        <Calendar size={18} className="text-sky-400" />
                        <span className="text-gray-300">{event.date}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Clock size={18} className="text-sky-400" />
                        <span className="text-gray-300">{event.time}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Users size={18} className="text-sky-400" />
                        <span className="text-gray-300">
                          {booked}/{capacity} booked
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-gray-400 mb-2">
                        <span>Availability</span>
                        <span className="font-medium">
                          {Math.round(availablePercent)}%
                        </span>
                      </div>
                      <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors"
                          style={{ width: `${availablePercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                      <div className="px-5 py-4 border-t border-gray-700/50 bg-gray-900/30 flex items-center justify-between">
                  {/* <div className="flex items-center justify-between border-t border-gray-700/60 pt-5 mt-6"> */}
                    <div>
                      <p className="text-xs text-gray-400">Price</p>
                      <p className="text-2xl font-bold text-white">
                       ₹{event.price}

                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedEvent(event);
                        setOpen(true);
                      }}
                      className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-medium transition-colors"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
                // </div>
              );
            })}
          </div>
        )}

        {/* Booking Modal */}
        {open && selectedEvent && (
          <BookingModal
            event={selectedEvent}
            isOpen={open}
            onConfirm={handleBooking}
            onClose={() => setOpen(false)}
          />
        )}
      </div>
    </div>
  );
};

export default Events;