import { useEffect, useState } from "react";
import MainLayout from "../components/MainLayout";
import {
  getFinanceSummary,
  getFinanceToday,
  getDailyFinance,
  getTopProducts,
} from "../api/finance";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const Finance = () => {
  const [summary, setSummary] = useState(null);
  const [today, setToday] = useState(null);
  const [daily, setDaily] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [s, t, d, p] = await Promise.all([
        getFinanceSummary(),
        getFinanceToday(),
        getDailyFinance("2026-01-01", "2026-01-31"),
        getTopProducts(5),
      ]);
      setSummary(s.data);
      setToday(t.data);
      setDaily(d.data);
      setTopProducts(p.data);
    } catch (error) {
      console.error("Error fetching finance data:", error);
    } finally {
      setLoading(false);
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 bg-opacity-95 backdrop-blur-lg rounded-lg p-3 border border-purple-500 border-opacity-50 shadow-xl">
          <p className="text-gray-300 text-sm mb-1">{label}</p>
          <p className="text-purple-400 font-bold">
            Rp {payload[0].value?.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 bg-opacity-95 backdrop-blur-lg rounded-lg p-3 border border-purple-500 border-opacity-50 shadow-xl">
          <p className="text-white font-semibold mb-1">{label}</p>
          <p className="text-purple-400 font-bold">
            {payload[0].value} sold
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-purple-500 mb-4"></div>
            <p className="text-white text-xl">Loading Finance Data...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Finance Dashboard</h1>
          <p className="text-gray-400">Monitor your business performance</p>
        </div>

        {/* TODAY'S STATS */}
        {today && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Today's Performance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card
                title="Today's Transactions"
                value={today.total_transactions}
                icon={
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                }
                gradient="from-blue-600 to-cyan-600"
              />
              <Card
                title="Today's Products Sold"
                value={today.total_products_sold}
                icon={
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                }
                gradient="from-purple-600 to-pink-600"
              />
              <Card
                title="Today's Revenue"
                value={`Rp ${today.total_revenue?.toLocaleString()}`}
                icon={
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                gradient="from-green-600 to-emerald-600"
              />
            </div>
          </div>
        )}

        {/* OVERALL SUMMARY */}
        {summary && (
          <div>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Overall Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card
                title="Total Transactions"
                value={summary.total_transactions}
                icon={
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                }
                gradient="from-indigo-600 to-purple-600"
              />
              <Card
                title="Products Sold"
                value={summary.total_products_sold}
                icon={
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                }
                gradient="from-orange-600 to-red-600"
              />
              <Card
                title="Total Revenue"
                value={`Rp ${summary.total_revenue?.toLocaleString()}`}
                icon={
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                }
                gradient="from-emerald-600 to-teal-600"
              />
            </div>
          </div>
        )}

        {/* DAILY REVENUE CHART */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl p-6 border border-purple-500 border-opacity-30 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-linear-to-r from-purple-600 to-pink-600 p-3 rounded-lg shadow-lg shadow-purple-500/50">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Daily Revenue</h2>
              <p className="text-gray-400 text-sm">Revenue trend over time</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={daily}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9333ea" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis 
                dataKey="date" 
                stroke="#9ca3af" 
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#9ca3af" 
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="total_revenue"
                stroke="url(#colorRevenue)"
                strokeWidth={3}
                dot={{ fill: '#9333ea', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#ec4899' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* TOP PRODUCTS CHART */}
        <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-2xl p-6 border border-purple-500 border-opacity-30 shadow-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-linear-to-r from-orange-600 to-red-600 p-3 rounded-lg shadow-lg shadow-orange-500/50">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Top Products</h2>
              <p className="text-gray-400 text-sm">Best selling products</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={topProducts}>
              <defs>
                <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ea580c" stopOpacity={0.9} />
                  <stop offset="95%" stopColor="#dc2626" stopOpacity={0.7} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
              <XAxis 
                dataKey="product_name" 
                stroke="#9ca3af" 
                style={{ fontSize: '12px' }}
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis 
                stroke="#9ca3af" 
                style={{ fontSize: '12px' }}
              />
              <Tooltip content={<CustomBarTooltip />} />
              <Bar 
                dataKey="total_sold" 
                fill="url(#colorBar)" 
                radius={[8, 8, 0, 0]}
                maxBarSize={80}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </MainLayout>
  );
};

const Card = ({ title, value, icon, gradient }) => (
  <div className="bg-gray-800 bg-opacity-50 backdrop-blur-lg rounded-xl p-6 border border-purple-500 border-opacity-30 shadow-lg hover:shadow-purple-500/30 transition-all">
    <div className="flex items-center justify-between mb-4">
      <p className="text-gray-400 text-sm font-medium">{title}</p>
      <div className={`bg-linear-to-r ${gradient} p-2 rounded-lg shadow-lg`}>
        {icon}
      </div>
    </div>
    <p className="text-3xl font-bold text-white">{value}</p>
  </div>
);

export default Finance;