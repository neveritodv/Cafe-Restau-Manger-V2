import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiShoppingBag, FiPackage, FiDollarSign, FiRefreshCw, FiStar } from 'react-icons/fi';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import StatCard from '../components/common/StatCard';
import { dashboard } from '../api/endpoints';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, chartRes] = await Promise.all([
        dashboard.getStats(),
        dashboard.getSalesChart('week'),
      ]);
      setStats(statsRes.data);
      setChartData(chartRes.data);
    } catch (error) {
      toast.error('Error loading dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(value);

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f2937',
        titleColor: '#f9fafb',
        bodyColor: '#f9fafb',
        cornerRadius: 12,
        padding: 12,
        callbacks: {
          label: (ctx) => formatCurrency(ctx.parsed.y),
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(251, 146, 60, 0.1)' },
        ticks: { 
          callback: (value) => formatCurrency(value),
          color: '#9ca3af',
        },
      },
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af' },
      },
    },
    elements: {
      line: { 
        tension: 0.4,
        borderWidth: 3,
      },
    },
  };

  const lineChartData = {
    labels: chartData?.map((d) => new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' })) || [],
    datasets: [
      {
        label: 'Revenue',
        data: chartData?.map((d) => d.revenue) || [],
        borderColor: '#f97316',
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, 'rgba(249, 115, 22, 0.3)');
          gradient.addColorStop(1, 'rgba(249, 115, 22, 0.02)');
          return gradient;
        },
        fill: true,
        pointBackgroundColor: '#f97316',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 8,
      },
    ],
  };

  const hourlyData = stats?.hourly_sales || [];
  const barChartData = {
    labels: hourlyData.map((d) => `${d.hour}h`),
    datasets: [
      {
        label: 'Sales',
        data: hourlyData.map((d) => d.revenue),
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, '#f97316');
          gradient.addColorStop(1, '#ef4444');
          return gradient;
        },
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { 
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f2937',
        cornerRadius: 12,
        padding: 12,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(251, 146, 60, 0.1)' },
        ticks: { 
          callback: (value) => formatCurrency(value),
          color: '#9ca3af',
        },
      },
      x: {
        grid: { display: false },
        ticks: { color: '#9ca3af' },
      },
    },
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        <Sidebar />
        <div className="flex-1 ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 relative mx-auto mb-4">
              <div className="w-20 h-20 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin"></div>
              <span className="absolute inset-0 flex items-center justify-center text-3xl">🍽️</span>
            </div>
            <p className="text-lg font-bold text-orange-700">Loading Dashboard...</p>
            <p className="text-sm text-orange-400 mt-1">Fetching Marco Kesh analytics</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto">
        <Header title="Dashboard" onRefresh={fetchData} />
        <main className="p-6 lg:p-8">
          {/* Welcome Banner */}
          <div className="relative bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-3xl p-8 mb-8 overflow-hidden shadow-xl shadow-orange-200">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
            </div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-black text-white mb-2">
                  Welcome to Marco Kesh 👋
                </h1>
                <p className="text-orange-100 text-lg">
                  Here's what's happening with your restaurant today
                </p>
              </div>
              <button
                onClick={fetchData}
                className="px-4 py-2.5 bg-white/20 backdrop-blur-sm text-white rounded-xl font-semibold hover:bg-white/30 transition-all flex items-center gap-2 border border-white/20"
              >
                <FiRefreshCw className="text-lg" />
                Refresh
              </button>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Today's Revenue"
              value={formatCurrency(stats?.today?.revenue || 0)}
              icon={FiDollarSign}
              color="green"
              subtitle={`${stats?.today?.orders || 0} orders · Avg ${formatCurrency(stats?.today?.average || 0)}`}
            />
            <StatCard
              title="This Week"
              value={formatCurrency(stats?.week?.revenue || 0)}
              icon={FiTrendingUp}
              color="orange"
              subtitle={`${stats?.week?.orders || 0} orders`}
            />
            <StatCard
              title="This Month"
              value={formatCurrency(stats?.month?.revenue || 0)}
              icon={FiShoppingBag}
              color="purple"
              subtitle={`${stats?.month?.orders || 0} orders`}
            />
            <StatCard
              title="Low Stock Alert"
              value={stats?.low_stock || 0}
              icon={FiPackage}
              color={stats?.low_stock > 0 ? 'red' : 'green'}
              subtitle={stats?.low_stock > 0 ? 'Products need restocking' : 'All stocked up'}
            />
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-gray-800">Revenue Trend</h3>
                  <p className="text-sm text-gray-400">Last 7 days performance</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                  <FiTrendingUp className="text-orange-600" />
                </div>
              </div>
              <div className="h-72">
                <Line data={lineChartData} options={lineChartOptions} />
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-gray-800">Sales by Hour</h3>
                  <p className="text-sm text-gray-400">Peak hours analysis</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <FiShoppingBag className="text-amber-600" />
                </div>
              </div>
              <div className="h-72">
                <Bar data={barChartData} options={barChartOptions} />
              </div>
            </div>
          </div>

          {/* Bottom Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Products */}
            <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-gray-800 flex items-center gap-2">
                    <FiStar className="text-orange-500" />
                    Top Products
                  </h3>
                  <p className="text-sm text-gray-400">Best selling items</p>
                </div>
              </div>
              <div className="space-y-3">
                {stats?.top_products?.length > 0 ? (
                  stats.top_products.map((product, index) => (
                    <div 
                      key={product.id} 
                      className="flex items-center justify-between p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-100/50 transition-colors group"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${
                          index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white shadow-lg shadow-yellow-200' :
                          index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white shadow-lg shadow-gray-200' :
                          index === 2 ? 'bg-gradient-to-br from-orange-400 to-amber-600 text-white shadow-lg shadow-orange-200' :
                          'bg-white text-gray-500 border-2 border-orange-100'
                        }`}>
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800 group-hover:text-orange-600 transition-colors">
                            {product.name}
                          </p>
                          <p className="text-xs text-gray-400">
                            {product.total_quantity} sold
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-orange-600">
                          {formatCurrency(product.total_revenue)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <span className="text-4xl block mb-3">📊</span>
                    <p className="text-gray-400 font-medium">No data available yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-black text-gray-800">Recent Orders</h3>
                  <p className="text-sm text-gray-400">Latest transactions</p>
                </div>
              </div>
              <div className="space-y-3">
                {stats?.recent_orders?.length > 0 ? (
                  stats.recent_orders.slice(0, 5).map((order) => (
                    <div 
                      key={order.id} 
                      className="flex items-center justify-between p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-100/50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                          <span className="text-lg">🧾</span>
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">{order.order_number}</p>
                          <p className="text-xs text-gray-400">{order.user?.name || 'Guest'}</p>
                        </div>
                        <span
                          className={`ml-2 text-xs px-2.5 py-1 rounded-full font-bold ${
                            order.status === 'paid'
                              ? 'bg-emerald-100 text-emerald-700'
                              : order.status === 'pending'
                              ? 'bg-amber-100 text-amber-700'
                              : order.status === 'cancelled'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {order.status_label}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="font-black text-gray-800">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <span className="text-4xl block mb-3">📋</span>
                    <p className="text-gray-400 font-medium">No recent orders</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;