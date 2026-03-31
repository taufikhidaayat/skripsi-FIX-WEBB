import SalesChart from "./SalesChart";
import RecentOrders from "./RecentOrders";
import StatisticsOrders from "./StatisticsOrder";
import WelcomeBanner from "./WelcomeBanner";

export default function Dashboard() {
    return (
        <div className="min-h-screen text-gray-800 p-4 sm:p-6 lg:p-8 space-y-8">
            {/* Welcome Banner */}
            <section>
                <WelcomeBanner />
            </section>

            {/* Statistics Section */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                <StatisticsOrders />
            </section>

            {/* Recent Orders Section - Di atas agar admin langsung lihat */}
            <section>
                <RecentOrders />
            </section>

            {/* Sales & Distributor Chart Section */}
            <section>
                <SalesChart />
            </section>
        </div>
    );
}
