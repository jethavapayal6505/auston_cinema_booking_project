import { CalendarCheck, DollarSign, IndianRupee, Ticket } from "lucide-react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useEffect, useState } from "react";
import getStatus from "../../Helper/getStatus";
import formatDate from "../../Helper/formatDate";
import { useNavigate } from "react-router-dom";
import { ApiService } from "../../Services/ApiService";

const stats = [
    {
        id: 1,
        title: "Total Bookings (24 hours)",
        value: 0,
        bg: "bg-gradient-to-br from-purple-900/40 to-pink-900/30",
        iconBg: "bg-orange-600/80",
        icon: CalendarCheck,
    },
    {
        id: 2,
        title: "Total Revenue (24 hours)",
        value: 0,
        bg: "bg-gradient-to-br from-teal-900/40 to-cyan-900/30",
        iconBg: "bg-green-600/80",
        icon: IndianRupee,
    },
];

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [dashBoardStatasctics, setDashBoardStatistics] = useState(stats);
    const [events, setEvents] = useState([]);
    const [bookingCount, setBookingCount] = useState([]);
    const [bookingRevenue, setBookingRevenue] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [bookingCapacity, setBookingCapacity] = useState([]);
    const [cancelCount, setCancelledCount] = useState([]);
    const [eventStatus, setEventStatus] = useState([]);

    const barChartOptions = {
        chart: { 
            type: "column",
            backgroundColor: 'transparent',
        },
        title: { text: null },
        credits: { enabled: false },
        xAxis: {
            categories: bookingRevenue.map((item) => item.name),
            labels: { style: { color: '#e5e7eb' } }
        },
        yAxis: {
            min: 0,
            title: { text: "Values", style: { color: '#e5e7eb' } },
            labels: { style: { color: '#e5e7eb' } },
            gridLineColor: 'rgba(255,255,255,0.1)'
        },
        legend: { itemStyle: { color: '#e5e7eb' } },
        series: [
            { name: "Booking", data: bookingCount, color: '#f97316' },
            { name: "Capacity", data: bookingCapacity, color: '#10b981' },
            { name: "Cancelled", data: cancelCount, color: '#ef4444' },
            { name: "Revenue", data: bookingRevenue, color: '#8b5cf6' },
        ],
    };

    const pieChartOptions = {
        chart: { 
            type: "pie",
            backgroundColor: 'transparent',
        },
        title: { text: "" },
        credits: { enabled: false },
        plotOptions: {
            pie: {
                innerSize: "60%",
                dataLabels: { 
                    enabled: true,
                    style: { color: 'white', textOutline: 'none' }
                },
            },
        },
        series: [
            {
                name: "Events",
                data: eventStatus,
                colors: ['#f97316', '#eab308', '#10b981'],
            },
        ],
    };

    const loadEvents = async () => {
        const res = await ApiService.post("/events/list", { isAdminEvent: true });
        const allEvents = res.data.events;
        setEvents(allEvents);

        const statusCount = { UPCOMING: 0, LIVE: 0, COMPLETED: 0 };

        const modifiedStats = dashBoardStatasctics.map((item) => {
            if (item.id === 1) return { ...item, value: res.data?.totalBookings || 0 };
            if (item.id === 2) return { ...item, value: `₹${res.data?.totalRevenue || 0}` };
            return item;
        });

        const bookingCountData = allEvents.map(event => ({ name: event.title, y: Number(event.bookingCount) }));
        const cancelledCountData = allEvents.map(event => ({ name: event.title, y: Number(event.cancelledCount || 0) }));
        const bookingCapacityData = allEvents.map(event => ({ name: event.title, y: Number(event.capacity) }));
        const bookingPriceData = allEvents.map(event => ({ name: event.title, y: Number(event.bookingPrice || 0) }));

        allEvents.forEach(event => {
            const status = getStatus(event.date, event.time);
            statusCount[status] += 1;
        });

        const chartData = [
            { name: "UPCOMING", y: statusCount.UPCOMING },
            { name: "LIVE", y: statusCount.LIVE },
            { name: "COMPLETED", y: statusCount.COMPLETED },
        ];

        setEventStatus(chartData);
        setBookingCount(bookingCountData.map(d => d.y));
        setBookingCapacity(bookingCapacityData.map(d => d.y));
        setBookingRevenue(bookingPriceData.map(d => d.y));
        setDashBoardStatistics(modifiedStats);
        setCancelledCount(cancelledCountData.map(d => d.y));
    };

    const loadTickets = async () => {
        const response = await ApiService.get("/tickets/list");
        const tickets = response?.data;

        if (!tickets) return;

        const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

        const recentBookings = tickets
            .filter(ticket => new Date(ticket.createdAt) >= twentyFourHoursAgo)
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 2);

        const formatted = recentBookings.map((item) => ({
            id: item.id,
            user: item.user?.name,
            event: item.event?.title,
            date: formatDate(item.event?.date),
            time: item.event?.time,
            tickets: item.seats.join(', '),
            price: item.price,
            status: getStatus(item.event?.date, item.event?.time),
        }));

        setBookings(formatted);
    };

    useEffect(() => {
        loadEvents();
        loadTickets();
    }, []);

    return (
        <div 
            className="w-full min-h-screen p-6 space-y-8"
            style={{
                //background: 'radial-gradient(circle at 35% 25%, #6b45a4 0%, #8959dd 20%, #c026d3 40%, #db2777 60%, #6c182a 80%, #a53c5a 100%)',
                // Darker alternatives to try:
                // background: 'radial-gradient(circle at center, #393688, #7435d9, #ab45b4, #c33b74, #a63838)',
                background: 'radial-gradient(circle at 20% 30%, #302c6f, #6336a6, #6b45ae, #9d4bea, #ae3fbc)',
            }}
        >
            {/* HEADER */}
            <div>
                <h1 className="text-3xl font-bold text-white drop-shadow-lg">Dashboard</h1>
                <p className="text-gray-200 mt-1">Manage your ticket booking system</p>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {dashBoardStatasctics.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <div 
                            key={index} 
                            className={`bg-black/30 backdrop-blur-xl rounded-2xl shadow-xl p-6 flex justify-between items-center border border-white/10`}
                        >
                            <div className="w-full">
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`w-12 h-12 ${item.iconBg} rounded-xl flex items-center justify-center shadow-md`}>
                                        <Icon className="text-white" size={24} />
                                    </div>
                                </div>
                                <p className="text-sm text-gray-300">{item.title}</p>
                                <h2 className="text-3xl font-bold text-white mt-1">{item.value}</h2>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-black/35 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/10">
                    <h3 className="font-semibold text-white mb-2">movie Bookings</h3>
                    <p className="text-sm text-gray-300 mb-4">Top performing movie</p>
                    {bookingCapacity.length === 0 && bookingCount.length === 0 && 
                     bookingRevenue.length === 0 && cancelCount.length === 0 ? (
                        <p className="flex items-center justify-center min-h-[300px] text-xl font-medium text-gray-400">
                            No Data Available
                        </p>
                    ) : (
                        <HighchartsReact highcharts={Highcharts} options={barChartOptions} />
                    )}
                </div>

                <div className="bg-black/35 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-white/10">
                    <h3 className="font-semibold text-white mb-2">movie Status</h3>
                    <p className="text-sm text-gray-300 mb-4">Distribution overview</p>
                    <HighchartsReact highcharts={Highcharts} options={pieChartOptions} />
                </div>
            </div>

            {/* RECENT BOOKINGS */}
            {bookings.length > 0 && (
                <div>
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-white">Recent Bookings</h2>
                        <button 
                            className="text-orange-400 hover:text-orange-300 text-sm font-medium transition"
                            onClick={() => navigate('/admin/bookings')}
                        >
                            View All →
                        </button>
                    </div>

                    <div className="space-y-4">
                        {bookings.map((booking) => (
                            <div 
                                key={booking.id} 
                                className="bg-black/30 backdrop-blur-xl rounded-2xl shadow-xl p-5 flex justify-between items-center border border-white/10"
                            >
                                <div>
                                    <h4 className="font-semibold text-white">{booking.event}</h4>
                                    <p className="text-sm text-gray-300 mt-1">
                                        {booking.user} • {booking.date}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs bg-orange-600/80 text-white px-3 py-1.5 rounded-full font-medium">
                                        {booking.tickets} seats
                                    </span>
                                    <span className={`text-xs px-3 py-1.5 rounded-full font-medium capitalize text-white
                                        ${booking.status === "UPCOMING" ? "bg-red-600/80" :
                                          booking.status === "LIVE" ? "bg-yellow-600/80" :
                                          "bg-green-600/80"}`}
                                    >
                                        {booking.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminDashboard;