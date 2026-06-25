import React, { useState, useEffect } from 'react';
import {
  FiCalendar,
  FiTrendingUp,
  FiPackage,
  FiBarChart2,
  FiDollarSign,
  FiShoppingBag,
  FiAward,
  FiDownload,
  FiRefreshCw,
  FiPieChart,
} from 'react-icons/fi';
import { Bar, Line } from 'react-chartjs-2';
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
import { reports } from '../api/endpoints';
import toast from 'react-hot-toast';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Reports = () => {
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split('T')[0],
    to: new Date().toISOString().split('T')[0],
  });
  const [salesData, setSalesData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [stockReport, setStockReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('sales');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [salesRes, forecastRes, stockRes] = await Promise.all([
        reports.getSales({ from: dateRange.from, to: dateRange.to }),
        reports.getForecast({ date: new Date().toISOString().split('T')[0] }),
        reports.getStockReport(),
      ]);
      setSalesData(salesRes.data);
      setForecastData(forecastRes.data);
      setStockReport(stockRes.data);
    } catch (error) {
      toast.error('Error loading report data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [dateRange]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(value);

  const chartColors = {
    primary: '#f97316',
    primaryLight: 'rgba(249, 115, 22, 0.15)',
    primaryBar: 'rgba(249, 115, 22, 0.8)',
    secondary: '#ef4444',
    category: ['#f97316', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#06b6d4'],
  };

  const hourlyChartData = {
    labels: salesData?.hourly_sales?.map((d) => `${d.hour}h`) || [],
    datasets: [
      {
        label: 'Revenue',
        data: salesData?.hourly_sales?.map((d) => d.revenue) || [],
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, '#f97316');
          gradient.addColorStop(1, '#ef4444');
          return gradient;
        },
        borderRadius: 10,
        borderSkipped: false,
      },
    ],
  };

  const categoryChartData = {
    labels: salesData?.category_sales?.map((d) => d.name) || [],
    datasets: [
      {
        label: 'Revenue by Category',
        data: salesData?.category_sales?.map((d) => d.total_revenue) || [],
        backgroundColor: chartColors.category,
        borderRadius: 10,
        borderSkipped: false,
      },
    ],
  };

  const forecastChartData = {
    labels: forecastData?.forecast?.map((d) => `${d.hour}h`) || [],
    datasets: [
      {
        label: 'Predicted Quantity',
        data: forecastData?.forecast?.map((d) => d.predicted_quantity) || [],
        borderColor: chartColors.primary,
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, 'rgba(249, 115, 22, 0.3)');
          gradient.addColorStop(1, 'rgba(249, 115, 22, 0.02)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: '#f97316',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointHoverRadius: 8,
        borderWidth: 3,
      },
    ],
  };

  const barOptions = {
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
        grid: { color: 'rgba(251, 146, 60, 0.08)' },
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

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1f2937',
        cornerRadius: 12,
        padding: 12,
        callbacks: {
          label: (ctx) => `${ctx.parsed.y} units`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(251, 146, 60, 0.08)' },
        ticks: { color: '#9ca3af' },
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
            <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-orange-700 font-medium">Loading reports...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto">
        <Header title="Reports & Analytics" onRefresh={fetchData} />
        <main className="p-6 lg:p-8">
          {/* Welcome Banner */}
          <div className="relative bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 rounded-3xl p-6 mb-8 overflow-hidden shadow-xl shadow-orange-200">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-72 h-72 bg-white rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            </div>
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-black text-white mb-1">Reports & Analytics</h1>
                <p className="text-orange-100 text-sm">Data-driven insights for your restaurant</p>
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

          {/* Date Range Picker */}
          <div className="bg-white rounded-2xl p-5 mb-6 border border-orange-100 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                  <FiCalendar className="text-orange-600 text-lg" />
                </div>
                <span className="text-sm font-bold text-gray-700">Period:</span>
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <input
                  type="date"
                  value={dateRange.from}
                  onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                  className="px-4 py-2.5 border-2 border-orange-100 rounded-xl focus:outline-none focus:border-orange-400 transition-all text-gray-700 font-medium"
                />
                <span className="text-orange-400 font-bold">→</span>
                <input
                  type="date"
                  value={dateRange.to}
                  onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                  className="px-4 py-2.5 border-2 border-orange-100 rounded-xl focus:outline-none focus:border-orange-400 transition-all text-gray-700 font-medium"
                />
                <button
                  onClick={fetchData}
                  className="px-6 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200"
                >
                  Apply
                </button>
              </div>
              <button className="px-4 py-2.5 border-2 border-orange-200 text-orange-600 rounded-xl font-semibold hover:bg-orange-50 transition-all flex items-center gap-2">
                <FiDownload className="text-sm" />
                Export
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 bg-white rounded-2xl p-1.5 border border-orange-100 shadow-sm">
            {[
              { id: 'sales', label: 'Sales', icon: '💰' },
              { id: 'forecast', label: 'Forecast', icon: '🔮' },
              { id: 'stock', label: 'Stock', icon: '📦' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
                    : 'text-gray-500 hover:text-orange-600 hover:bg-orange-50'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* SALES TAB */}
          {activeTab === 'sales' && salesData && (
            <div className="space-y-6">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Total Revenue</p>
                      <p className="text-2xl font-black text-orange-600 mt-1">{formatCurrency(salesData.summary.total_revenue)}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
                      <FiDollarSign className="text-white text-xl" />
                    </div>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Orders</p>
                      <p className="text-2xl font-black text-gray-800 mt-1">{salesData.summary.total_orders}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-200">
                      <FiShoppingBag className="text-white text-xl" />
                    </div>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Avg Order</p>
                      <p className="text-2xl font-black text-gray-800 mt-1">{formatCurrency(salesData.summary.average_order)}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-200">
                      <FiTrendingUp className="text-white text-xl" />
                    </div>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Top Product</p>
                      <p className="text-lg font-black text-gray-800 mt-1 truncate max-w-[140px]">{salesData.top_products?.[0]?.name || '-'}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-200">
                      <FiAward className="text-white text-xl" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h4 className="font-black text-gray-800">Sales by Hour</h4>
                      <p className="text-xs text-gray-400">Peak hours analysis</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                      <FiBarChart2 className="text-orange-600" />
                    </div>
                  </div>
                  <div className="h-72">
                    <Bar data={hourlyChartData} options={barOptions} />
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h4 className="font-black text-gray-800">Revenue by Category</h4>
                      <p className="text-xs text-gray-400">Category performance</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                      <FiPieChart className="text-amber-600" />
                    </div>
                  </div>
                  <div className="h-72">
                    <Bar data={categoryChartData} options={barOptions} />
                  </div>
                </div>
              </div>

              {/* Top Products Table */}
              <div className="bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                <div className="p-5 border-b border-orange-100">
                  <h4 className="font-black text-gray-800 flex items-center gap-2">
                    <FiAward className="text-amber-500" /> Top 10 Products
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-orange-50/50">
                        <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase">#</th>
                        <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase">Product</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-gray-500 uppercase">Qty</th>
                        <th className="px-5 py-4 text-right text-xs font-bold text-gray-500 uppercase">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-orange-50">
                      {salesData.top_products?.map((p, i) => (
                        <tr key={p.id || i} className="hover:bg-orange-50/30 transition-colors">
                          <td className="px-5 py-4">
                            <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm font-black ${
                              i === 0 ? 'bg-yellow-100 text-yellow-700' :
                              i === 1 ? 'bg-gray-100 text-gray-600' :
                              i === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'
                            }`}>
                              {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-sm font-bold text-gray-800">{p.name}</td>
                          <td className="px-5 py-4 text-center text-sm text-gray-600">{p.total_quantity}</td>
                          <td className="px-5 py-4 text-right text-sm font-black text-orange-600">{formatCurrency(p.total_revenue)}</td>
                        </tr>
                      ))}
                      {(!salesData.top_products || salesData.top_products.length === 0) && (
                        <tr>
                          <td colSpan="4" className="px-5 py-12 text-center">
                            <div className="text-gray-400">
                              <FiBarChart2 className="text-3xl mx-auto mb-2" />
                              <p className="font-medium">No data available</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* FORECAST TAB */}
          {activeTab === 'forecast' && forecastData && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-3">
                  <div>
                    <h4 className="font-black text-gray-800">Sales Forecast</h4>
                    <p className="text-xs text-gray-400">AI-powered predictions</p>
                  </div>
                  <span className="text-sm font-bold bg-orange-100 text-orange-700 px-4 py-2 rounded-xl">
                    Predicted Total: {formatCurrency(forecastData.total_predicted_revenue)}
                  </span>
                </div>
                <div className="h-72">
                  <Line data={forecastChartData} options={lineOptions} />
                </div>
              </div>

              {forecastData.suggestions && forecastData.suggestions.length > 0 && (
                <div className="bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                  <div className="p-5 border-b border-orange-100">
                    <h4 className="font-black text-gray-800 flex items-center gap-2">
                      <FiPackage className="text-orange-500" /> Restocking Suggestions
                    </h4>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-orange-50/50">
                          <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase">Product</th>
                          <th className="px-5 py-4 text-center text-xs font-bold text-gray-500 uppercase">Current</th>
                          <th className="px-5 py-4 text-center text-xs font-bold text-gray-500 uppercase">Predicted</th>
                          <th className="px-5 py-4 text-right text-xs font-bold text-gray-500 uppercase">To Order</th>
                          <th className="px-5 py-4 text-center text-xs font-bold text-gray-500 uppercase">Priority</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-orange-50">
                        {forecastData.suggestions.map((s) => (
                          <tr key={s.product_id} className="hover:bg-orange-50/30 transition-colors">
                            <td className="px-5 py-4 text-sm font-bold text-gray-800">{s.product_name}</td>
                            <td className="px-5 py-4 text-center text-sm text-gray-600">{s.current_stock}</td>
                            <td className="px-5 py-4 text-center text-sm text-gray-600">{s.predicted_need}</td>
                            <td className="px-5 py-4 text-right text-sm font-black text-orange-600">{s.suggested_order}</td>
                            <td className="px-5 py-4 text-center">
                              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold ${
                                s.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                              }`}>
                                {s.priority === 'high' ? '🚨 Urgent' : '⚡ Medium'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STOCK TAB */}
          {activeTab === 'stock' && stockReport && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Total Products</p>
                      <p className="text-2xl font-black text-gray-800 mt-1">{stockReport.summary.total_products}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
                      <FiPackage className="text-white text-xl" />
                    </div>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Stock Value</p>
                      <p className="text-2xl font-black text-orange-600 mt-1">{formatCurrency(stockReport.summary.total_stock_value)}</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-200">
                      <FiDollarSign className="text-white text-xl" />
                    </div>
                  </div>
                </div>
                <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Low Stock</p>
                      <p className={`text-2xl font-black mt-1 ${stockReport.summary.low_stock_count > 0 ? 'text-red-500' : 'text-green-500'}`}>
                        {stockReport.summary.low_stock_count}
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${
                      stockReport.summary.low_stock_count > 0
                        ? 'bg-gradient-to-br from-red-500 to-pink-500 shadow-red-200'
                        : 'bg-gradient-to-br from-green-500 to-emerald-500 shadow-green-200'
                    }`}>
                      <FiTrendingUp className="text-white text-xl" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden hover:shadow-md transition-all">
                <div className="p-5 border-b border-orange-100">
                  <h4 className="font-black text-gray-800 flex items-center gap-2">
                    <FiPackage className="text-orange-500" /> Stock Details
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-orange-50/50">
                        <th className="px-5 py-4 text-left text-xs font-bold text-gray-500 uppercase">Product</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-gray-500 uppercase">Stock</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-gray-500 uppercase">Unit Price</th>
                        <th className="px-5 py-4 text-right text-xs font-bold text-gray-500 uppercase">Value</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-gray-500 uppercase">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-orange-50">
                      {stockReport.products?.map((p) => (
                        <tr key={p.id} className="hover:bg-orange-50/30 transition-colors">
                          <td className="px-5 py-4 text-sm font-bold text-gray-800">{p.name}</td>
                          <td className="px-5 py-4 text-center text-sm text-gray-600">{p.stock_quantity}</td>
                          <td className="px-5 py-4 text-center text-sm text-gray-600">{formatCurrency(p.price)}</td>
                          <td className="px-5 py-4 text-right text-sm font-bold text-gray-800">{formatCurrency(p.stock_value)}</td>
                          <td className="px-5 py-4 text-center">
                            <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold ${
                              p.stock_quantity <= p.min_stock_alert ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                            }`}>
                              {p.stock_quantity <= p.min_stock_alert ? '⚠️ Alert' : '✅ OK'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {(!stockReport.products || stockReport.products.length === 0) && (
                        <tr>
                          <td colSpan="5" className="px-5 py-12 text-center">
                            <div className="text-gray-400">
                              <FiPackage className="text-3xl mx-auto mb-2" />
                              <p className="font-medium">No products in stock</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Reports;