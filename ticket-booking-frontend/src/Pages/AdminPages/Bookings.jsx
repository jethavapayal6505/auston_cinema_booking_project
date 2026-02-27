import { useEffect, useState } from "react";
import { Pencil, X, Download, ChevronDown, Search, XCircle } from "lucide-react";
import getStatus from "../../Helper/getStatus";
import formatDate from "../../Helper/formatDate";
import EditBookingModal from "../../Components/EditBookingModal";
import { ApiService } from "../../Services/ApiService";

export default function ManageBookings() {
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [isEditOpen, setIsEditOpen] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [eventFilter, setEventFilter] = useState("");

    const loadTickets = async () => {
        const response = await ApiService.get("/tickets/list");
        const tickets = response?.data;
        if (!tickets) {
            console.log("No ticket data received", response);
            return;
        }

        const formatted = tickets.map((item) => ({
            id: item.id,
            user: item.user?.name,
            event: item.event?.title,
            date: formatDate(item.event?.date),
            rawDate: item.event?.date,
            time: item.event?.time,
            tickets: item.seats.join(', '),
            price: item.price,
            status: getStatus(item.event?.date, item.event?.time),
            capacity: item?.event?.capacity
        }));

        setBookings(formatted);
        setFilteredBookings(formatted);
    };

    useEffect(() => {
        loadTickets();
    }, []);

    useEffect(() => {
        let temp = [...bookings];

        if (searchTerm.trim() !== "") {
            temp = temp.filter((b) =>
                b.id.toString().includes(searchTerm) ||
                b.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                b.event.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (statusFilter !== "") {
            temp = temp.filter((b) => b.status === statusFilter);
        }

        if (eventFilter !== "") {
            temp = temp.filter((b) => b.event === eventFilter);
        }

        setFilteredBookings(temp);
    }, [searchTerm, statusFilter, eventFilter, bookings]);

    const openEditModal = (booking) => {
        setSelectedBooking(booking);
        setIsEditOpen(true);
        console.log(booking)
    };

    const closeModal = () => {
        setIsEditOpen(false);
        setSelectedBooking(null);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setSelectedBooking((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async (data) => {
        await ApiService.put(`/tickets/update/${data.id}`, data)
        loadTickets()
        closeModal();
    };

    const deleteBooking = async (booking) => {
        await ApiService.delete(`/tickets/delete/${booking.id}`)
        loadTickets()
    }

    const handleExport = async (booking) => {
        try {
            const response = await ApiService.postBlob("/tickets/export/excel", Array.isArray(booking) ? booking : [booking])
            const url = window.URL.createObjectURL(new Blob([response.data]));

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", "tickets.xlsx");

            document.body.appendChild(link);
            link.click();

            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(url);
        }
        catch (error) {
            console.error("Excel download error:", error);
        }
    }

    const eventNames = bookings.map((b) => b.event);
    const uniqueEvents = [...new Set(eventNames)];

    return (
        <div 
            className="w-full p-6 min-h-screen"
            style={{
                //background: 'radial-gradient(circle at 30% 20%, #d9575b 0%, #d78872 30%, #d87e65 50%, #a1c4fd 70%, #9cd8f4 100%)',
                // Alternative options:
                // background: 'radial-gradient(circle at center, #ec5555, #f0bb48, #38c7e8, #5f27cd, #af50de)',
                // background: 'radial-gradient(circle at 20% 30%, #db73e7, #6dd5ed, #6e97d9, #82c1de, #c55db7)',
                background: 'radial-gradient(circle at 20% 30%, #302c6f, #6336a6, #6b45ae, #9d4bea, #ae3fbc)',
            }}
        >
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-white drop-shadow-xl">Manage Bookings</h1>
                <p className="text-white/80 mt-2 text-lg">
                    View, create, and manage all ticket bookings
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-3 w-full max-w-4xl flex-wrap">
                    {/* Search Icon */}
                    <button
                        className="relative left-1 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white rounded-full p-2 shadow-lg transition"
                    >
                        <Search size={16} />
                    </button>

                    {/* Search Bar */}
                    <input
                        type="text"
                        placeholder="Search by ID, user, or Movie..."
                        className="px-5 py-3 pr-12 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-white placeholder-white/70 shadow-lg w-full max-w-md focus:outline-none focus:ring-2 focus:ring-white/30"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    {/* Status Filter */}
                    <div className="relative">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="appearance-none px-5 py-3 pr-10 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-white/30"
                        >
                            <option value="" className="text-gray-800">All Status</option>
                            <option value="UPCOMING" className="text-gray-800">Upcoming</option>
                            <option value="LIVE" className="text-gray-800">Live</option>
                            <option value="COMPLETED" className="text-gray-800">Completed</option>
                        </select>
                        <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70" />
                    </div>

                    {/* Event Filter */}
                    <div className="relative">
                        <select
                            value={eventFilter}
                            onChange={(e) => setEventFilter(e.target.value)}
                            className="appearance-none px-5 py-3 pr-10 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm text-white shadow-lg focus:outline-none focus:ring-2 focus:ring-white/30"
                        >
                            <option value="" className="text-gray-800">All Movie</option>
                            {uniqueEvents.map((event, index) => (
                                event && (
                                    <option key={index} value={event} className="text-gray-800">
                                        {event}
                                    </option>
                                )
                            ))}
                        </select>
                        <ChevronDown size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70" />
                    </div>
                </div>

                <button 
                    className="cursor-pointer flex items-center gap-2 px-6 py-3 rounded-full bg-white/20 backdrop-blur-sm text-white border border-white/20 shadow-lg hover:bg-white/30 transition"
                    onClick={() => handleExport(filteredBookings)}
                >
                    <Download size={16} /> Export
                </button>
            </div>

            {/* Table Container */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl border border-white/20">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-white/20">
                            <tr>
                                <th className="p-4 text-left text-white/90 font-semibold border-b border-white/10">Booking ID</th>
                                <th className="p-4 text-left text-white/90 font-semibold border-b border-white/10">User</th>
                                <th className="p-4 text-left text-white/90 font-semibold border-b border-white/10">Movie</th>
                                <th className="p-4 text-left text-white/90 font-semibold border-b border-white/10">Date</th>
                                <th className="p-4 text-left text-white/90 font-semibold border-b border-white/10">Time</th>
                                <th className="p-4 text-left text-white/90 font-semibold border-b border-white/10">Tickets</th>
                                <th className="p-4 text-left text-white/90 font-semibold border-b border-white/10">Status</th>
                                <th className="p-4 text-center text-white/90 font-semibold border-b border-white/10">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredBookings.length > 0 ? (
                                filteredBookings.map((booking) => (
                                    <tr
                                        key={booking.id}
                                        className="border-b border-white/10 hover:bg-white/5 transition"
                                    >
                                        <td className="p-4 text-white/90">{booking.id}</td>
                                        <td className="p-4 text-white/90">{booking.user}</td>
                                        <td className="p-4 text-white/90 line-clamp-1">{booking.event}</td>
                                        <td className="p-4 text-white/90">{booking.date}</td>
                                        <td className="p-4 text-white/90">{booking.time}</td>
                                        <td className="p-4 text-white/90 line-clamp-1">{booking.tickets}</td>

                                        <td className="p-4">
                                            <span
                                                className={`text-white px-4 py-2 rounded-full text-xs font-semibold capitalize inline-block shadow-md
                                                ${booking.status === "UPCOMING"
                                                    ? "bg-red-500/90"
                                                    : booking.status === "LIVE"
                                                        ? "bg-yellow-500/90"
                                                        : "bg-green-500/90"
                                                }`}
                                            >
                                                {booking.status}
                                            </span>
                                        </td>

                                        <td className="p-4 text-center flex items-center justify-center gap-2">
                                            <button
                                                onClick={() => openEditModal(booking)}
                                                className="p-2 rounded-full hover:bg-white/20 backdrop-blur-sm transition text-white"
                                            >
                                                <Pencil size={18} />
                                            </button>

                                            <button 
                                                className="p-2 rounded-full hover:bg-red-500/20 backdrop-blur-sm transition text-red-300"
                                                onClick={() => deleteBooking(booking)}
                                            >
                                                <XCircle size={20} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={8} className="p-8 text-center text-white/70">
                                        No bookings found matching your filters
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <EditBookingModal
                isEditOpen={isEditOpen}
                selectedBooking={selectedBooking}
                closeModal={closeModal}
                handleChange={handleChange}
                handleSave={handleSave}
            />
        </div>
    );
}