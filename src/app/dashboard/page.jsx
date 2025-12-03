"use client";

import { useState, useEffect } from "react";
import HomePage from "@/components/home/home-page";
import ServicesPage from "@/components/service/services-page";
import LogoutPage from "../auth/logout/logout-page";
import SalesPage from "@/components/sales/sales-page";
import report from "@/components/report/report-page"
import { fetchDashboardStats, fetchServices, getSales } from "@/lib/app-loader";


export default function DashboardPage() {
    const [active, setActive] = useState("home");
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({
        totalServices: 0,
        annualRevenue: 0,
        monthlyRevenue: []
    });
    const [services, setServices] = useState([])
    const [sales, setSales] = useState([])

    useEffect(() => {
        async function loader() {
            try {
                const dashboardStats = await fetchDashboardStats()
                setStats(dashboardStats)
                const services = await fetchServices()
                setServices(services)
                const sales_ = await getSales()
                setSales(sales_)
            } catch (error) {
                console.log(error)
            }
        }
        loader()
    }, [active]);

    console.log(sales)

    const menuItems = [
        { name: "Home", key: "home" },
        { name: "Services", key: "services" },
        { name: "Sales", key: "sales" },
        { name: "Report", key: "report" },
        { name: "Logout", key: "logout" },
    ];

    const renderActivePage = () => {
        switch (active) {
            case "home":
                return <HomePage stats={stats} loading={loading} />;
            case "services":
                return <ServicesPage services_={services} loading={loading} />;
            case "sales":
                return <SalesPage transactions_={sales} loading={loading} />;
                case "report":
                    return <Report />;
            case "logout":
                return <LogoutPage CancelButton={(() => setActive("home"))} />;
            default:
                return <HomePage />;
        }
    };


    return (
        <div className="flex min-h-screen bg-gray-50">

            <aside className="w-64 bg-white border-r p-6">
                <h2 className="text-2xl font-bold text-blue-600 mb-8">Beauty Studio</h2>

                <nav className="flex flex-col gap-3">
                    {menuItems.map((item) => (
                        <button
                            key={item.key}
                            onClick={() => setActive(item.key)}
                            className={`text-left px-4 py-3 rounded-lg font-medium transition-colors ${active === item.key
                                ? "bg-blue-100 text-blue-700 border border-blue-200"
                                : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                                }`}
                        >
                            {item.name}
                        </button>
                    ))}
                </nav>
            </aside>

            <main className="flex-1 p-8">
                {renderActivePage()}
            </main>
        </div>
    );
}