import SalesChart from "./SalesChart";
import RecentOrders from "./RecentOrders";
import StatisticsOrders from "./StatisticsOrder";
import WelcomeBanner from "./WelcomeBanner";
import RevenueReport from "./RevenueReport";
import ReturnLossReport from "./ReturnLossReport";
import LowStockAlert from "./LowStockAlert";
import ReviewReportAlert from "./ReviewReportAlert";
import TopProductPairs from "./TopProductPairs";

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

            {/* Low Stock Alert - auto hidden kalau tidak ada produk stok rendah */}
            <section>
                <LowStockAlert />
            </section>

            {/* Review Report Alert - auto hidden kalau tidak ada ulasan dilaporkan */}
            <section>
                <ReviewReportAlert />
            </section>

            {/* Revenue Report Section */}
            <section id="revenue-report" className="scroll-mt-6">
                <RevenueReport />
            </section>

            {/* Return Loss Report Section */}
            <section id="return-loss-report" className="scroll-mt-6">
                <ReturnLossReport />
            </section>

            {/* Top Product Pairs Section */}
            <section>
                <TopProductPairs />
            </section>

            {/* Sales & Distributor Chart Section */}
            <section>
                <SalesChart />
            </section>
        </div>
    );
}
