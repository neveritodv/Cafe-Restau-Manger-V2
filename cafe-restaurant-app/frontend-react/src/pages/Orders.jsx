import React, { useState, useEffect } from 'react';
import { 
  FiPlus, FiSearch, FiCamera, FiPrinter, FiX, FiCheck, FiClock, 
  FiChevronRight, FiFilter, FiShoppingBag, FiUsers, FiDollarSign,
  FiArrowRight, FiAlertCircle
} from 'react-icons/fi';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import Modal from '../components/common/Modal';
import QRScanner from '../components/orders/QRScanner';
import { orders, products } from '../api/endpoints';
import toast from 'react-hot-toast';

const Orders = () => {
  const [orderList, setOrderList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // table or cards
  const [orderForm, setOrderForm] = useState({
    type: 'dine_in',
    payment_method: 'cash',
    items: [],
    discount: 0,
    paid_amount: 0,
    notes: '',
  });
  const [productSearch, setProductSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [allProducts, setAllProducts] = useState([]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orders.getAll({ status: statusFilter || undefined });
      setOrderList(res.data.data || []);
    } catch (error) {
      toast.error('Error loading orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await products.getAll({ active: true });
      setAllProducts(res.data.data || []);
    } catch (error) {
      console.error('Error loading products');
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchProducts();
  }, [statusFilter]);

  const handleSearchProduct = (query) => {
    setProductSearch(query);
    if (query.length > 1) {
      const results = allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.sku?.toLowerCase().includes(query.toLowerCase())
      );
      setSearchResults(results.slice(0, 10));
    } else {
      setSearchResults([]);
    }
  };

  const addItemToOrder = (product) => {
    const existing = orderForm.items.find((item) => item.product_id === product.id);
    if (existing) {
      setOrderForm({
        ...orderForm,
        items: orderForm.items.map((item) =>
          item.product_id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        ),
      });
    } else {
      setOrderForm({
        ...orderForm,
        items: [
          ...orderForm.items,
          {
            product_id: product.id,
            name: product.name,
            price: product.price,
            quantity: 1,
            total: product.price,
          },
        ],
      });
    }
    setProductSearch('');
    setSearchResults([]);
  };

  const removeItem = (index) => {
    setOrderForm({ ...orderForm, items: orderForm.items.filter((_, i) => i !== index) });
  };

  const updateQuantity = (index, delta) => {
    const newItems = [...orderForm.items];
    newItems[index].quantity = Math.max(1, newItems[index].quantity + delta);
    newItems[index].total = newItems[index].quantity * newItems[index].price;
    setOrderForm({ ...orderForm, items: newItems });
  };

  const calculateTotals = () => {
    const subtotal = orderForm.items.reduce((sum, item) => sum + item.total, 0);
    const discount = parseFloat(orderForm.discount) || 0;
    const tax = (subtotal - discount) * 0.10;
    const total = subtotal - discount + tax;
    return { subtotal, discount, tax, total };
  };

  const handleSubmitOrder = async () => {
    if (orderForm.items.length === 0) {
      toast.error('Add at least one product');
      return;
    }
    const { subtotal, discount, tax, total } = calculateTotals();
    const data = {
      type: orderForm.type,
      payment_method: orderForm.payment_method,
      items: orderForm.items.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
      discount: discount,
      paid_amount: parseFloat(orderForm.paid_amount) || 0,
      notes: orderForm.notes,
    };
    try {
      const res = await orders.create(data);
      toast.success(`Order #${res.data.order_number} created! 🎉`);
      setModalOpen(false);
      setOrderForm({
        type: 'dine_in',
        payment_method: 'cash',
        items: [],
        discount: 0,
        paid_amount: 0,
        notes: '',
      });
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error creating order');
    }
  };

  const updateOrderStatus = async (id, status) => {
    try {
      await orders.updateStatus(id, status);
      toast.success('Status updated ✅');
      fetchOrders();
    } catch (error) {
      toast.error('Error updating status');
    }
  };

  const printInvoice = async (id) => {
    try {
      const res = await orders.invoice(id);
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (error) {
      toast.error('Error generating invoice');
    }
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(value);

  const getStatusDetails = (status) => {
    const statusMap = {
      pending: { label: 'Pending', bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', icon: '🕐' },
      preparing: { label: 'Preparing', bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', icon: '👨‍🍳' },
      ready: { label: 'Ready', bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', icon: '✅' },
      served: { label: 'Served', bg: 'bg-indigo-100', text: 'text-indigo-700', border: 'border-indigo-200', icon: '🍽️' },
      paid: { label: 'Paid', bg: 'bg-emerald-100', text: 'text-emerald-700', border: 'border-emerald-200', icon: '💰' },
      cancelled: { label: 'Cancelled', bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200', icon: '❌' },
    };
    return statusMap[status] || { label: status, bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200', icon: '📋' };
  };

  const getTypeLabel = (type) => {
    const labels = {
      dine_in: '🍽️ Dine In',
      takeaway: '🛍️ Takeaway',
      delivery: '🛵 Delivery',
    };
    return labels[type] || type;
  };

  const getPaymentLabel = (method) => {
    const labels = {
      cash: '💵 Cash',
      card: '💳 Card',
      qr: '📱 QR Code',
    };
    return labels[method] || method;
  };

  const getNextStatus = (currentStatus) => {
    const flow = {
      pending: 'preparing',
      preparing: 'ready',
      ready: 'served',
      served: 'paid',
      paid: null,
      cancelled: null,
    };
    return flow[currentStatus] || null;
  };

  const canAdvanceStatus = (status) => {
    return status !== 'paid' && status !== 'cancelled' && getNextStatus(status) !== null;
  };

  // Stats
  const activeOrders = orderList.filter(o => o.status !== 'paid' && o.status !== 'cancelled').length;
  const todayRevenue = orderList
    .filter(o => o.status === 'paid')
    .reduce((sum, o) => sum + parseFloat(o.total || 0), 0);

  if (loading) {
    return (
      <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        <Sidebar />
        <div className="flex-1 ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-orange-700 font-medium">Loading orders...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto">
        <Header title="Orders" onRefresh={fetchOrders} />
        <main className="p-6 lg:p-8">
          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
                  <FiShoppingBag className="text-white text-xl" />
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-medium">Total Orders</p>
                  <p className="text-2xl font-black text-gray-800">{orderList.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center shadow-lg shadow-amber-200">
                  <FiClock className="text-white text-xl" />
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-medium">Active</p>
                  <p className="text-2xl font-black text-amber-600">{activeOrders}</p>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-200">
                  <FiDollarSign className="text-white text-xl" />
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-medium">Today's Revenue</p>
                  <p className="text-2xl font-black text-green-600">{formatCurrency(todayRevenue)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="bg-white rounded-2xl p-4 mb-6 border border-orange-100 shadow-sm">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:flex-none">
                  <FiFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="pl-11 pr-8 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all bg-white text-gray-700 font-medium appearance-none cursor-pointer"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">🕐 Pending</option>
                    <option value="preparing">👨‍🍳 Preparing</option>
                    <option value="ready">✅ Ready</option>
                    <option value="served">🍽️ Served</option>
                    <option value="paid">💰 Paid</option>
                    <option value="cancelled">❌ Cancelled</option>
                  </select>
                </div>
                <div className="flex bg-orange-50 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('table')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      viewMode === 'table' ? 'bg-white shadow-sm text-orange-600' : 'text-gray-400'
                    }`}
                  >
                    📋 List
                  </button>
                  <button
                    onClick={() => setViewMode('cards')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      viewMode === 'cards' ? 'bg-white shadow-sm text-orange-600' : 'text-gray-400'
                    }`}
                  >
                    🃏 Cards
                  </button>
                </div>
              </div>
              <div className="flex gap-3 w-full lg:w-auto">
                <button
                  onClick={() => setQrModalOpen(true)}
                  className="flex-1 lg:flex-none px-5 py-3 bg-orange-50 text-orange-600 rounded-2xl font-semibold hover:bg-orange-100 transition-all flex items-center justify-center gap-2 border-2 border-orange-200"
                >
                  <FiCamera className="text-lg" />
                  Scan QR
                </button>
                <button
                  onClick={() => {
                    setOrderForm({
                      type: 'dine_in',
                      payment_method: 'cash',
                      items: [],
                      discount: 0,
                      paid_amount: 0,
                      notes: '',
                    });
                    setModalOpen(true);
                  }}
                  className="flex-1 lg:flex-none px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 flex items-center justify-center gap-2"
                >
                  <FiPlus className="text-lg" />
                  New Order
                </button>
              </div>
            </div>
          </div>

          {/* Orders Table */}
          {viewMode === 'table' ? (
            <div className="bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-orange-50/50 border-b border-orange-100">
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Order #</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Total</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Payment</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-orange-50">
                    {orderList.map((order) => {
                      const statusDetails = getStatusDetails(order.status);
                      return (
                        <tr key={order.id} className="hover:bg-orange-50/30 transition-colors group">
                          <td className="px-6 py-4">
                            <span className="font-black text-gray-800">#{order.order_number}</span>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-gray-600">
                            {getTypeLabel(order.type)}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full ${statusDetails.bg} ${statusDetails.text} border ${statusDetails.border}`}>
                              {statusDetails.icon} {statusDetails.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold text-gray-800">
                            {formatCurrency(order.total)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600">
                            {getPaymentLabel(order.payment_method)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-500">
                            {new Date(order.ordered_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => printInvoice(order.id)}
                                className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all"
                                title="Print Invoice"
                              >
                                <FiPrinter />
                              </button>
                              
                              {canAdvanceStatus(order.status) && (
                                <button
                                  onClick={() => {
                                    const nextStatus = getNextStatus(order.status);
                                    if (nextStatus) {
                                      updateOrderStatus(order.id, nextStatus);
                                    }
                                  }}
                                  className="p-2 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-xl transition-all"
                                  title={`Advance to ${getStatusDetails(getNextStatus(order.status)).label}`}
                                >
                                  <FiArrowRight />
                                </button>
                              )}
                              
                              {order.status !== 'paid' && order.status !== 'cancelled' && (
                                <button
                                  onClick={() => {
                                    if (window.confirm('Cancel this order?')) {
                                      orders.cancel(order.id).then(() => {
                                        toast.success('Order cancelled');
                                        fetchOrders();
                                      }).catch(() => {
                                        toast.error('Error cancelling order');
                                      });
                                    }
                                  }}
                                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                                  title="Cancel Order"
                                >
                                  <FiX />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {orderList.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-2xl bg-orange-100 flex items-center justify-center mx-auto mb-4">
                    <FiShoppingBag className="text-3xl text-orange-400" />
                  </div>
                  <p className="text-gray-500 font-medium text-lg">No orders found</p>
                  <p className="text-gray-400 text-sm">Create a new order to get started</p>
                </div>
              )}
            </div>
          ) : (
            /* Card View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {orderList.map((order) => {
                const statusDetails = getStatusDetails(order.status);
                return (
                  <div key={order.id} className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-black text-gray-800 text-lg">#{order.order_number}</span>
                      <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${statusDetails.bg} ${statusDetails.text}`}>
                        {statusDetails.icon} {statusDetails.label}
                      </span>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Type</span>
                        <span className="font-medium text-gray-700">{getTypeLabel(order.type)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Payment</span>
                        <span className="font-medium text-gray-700">{getPaymentLabel(order.payment_method)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Date</span>
                        <span className="font-medium text-gray-700">
                          {new Date(order.ordered_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-orange-100 flex items-center justify-between">
                      <span className="text-2xl font-black text-orange-600">{formatCurrency(order.total)}</span>
                      <div className="flex gap-1">
                        <button onClick={() => printInvoice(order.id)} className="p-2 text-gray-400 hover:text-orange-500 hover:bg-orange-50 rounded-xl transition-all">
                          <FiPrinter />
                        </button>
                        {canAdvanceStatus(order.status) && (
                          <button
                            onClick={() => updateOrderStatus(order.id, getNextStatus(order.status))}
                            className="p-2 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-xl transition-all"
                          >
                            <FiArrowRight />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* New Order Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Order" size="xl">
        <div className="space-y-6">
          {/* Type & Payment */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Order Type</label>
              <select
                value={orderForm.type}
                onChange={(e) => setOrderForm({ ...orderForm, type: e.target.value })}
                className="w-full px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-700 font-medium"
              >
                <option value="dine_in">🍽️ Dine In</option>
                <option value="takeaway">🛍️ Takeaway</option>
                <option value="delivery">🛵 Delivery</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-bold text-gray-700 mb-2 block">Payment Method</label>
              <select
                value={orderForm.payment_method}
                onChange={(e) => setOrderForm({ ...orderForm, payment_method: e.target.value })}
                className="w-full px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-700 font-medium"
              >
                <option value="cash">💵 Cash</option>
                <option value="card">💳 Card</option>
                <option value="qr">📱 QR Code</option>
              </select>
            </div>
          </div>

          {/* Product Search */}
          <div>
            <label className="text-sm font-bold text-gray-700 mb-2 block">Add Products</label>
            <div className="relative">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400 text-lg" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => handleSearchProduct(e.target.value)}
                placeholder="Search products by name..."
                className="w-full pl-12 pr-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
              />
              {searchResults.length > 0 && (
                <div className="absolute z-20 mt-2 w-full bg-white rounded-2xl shadow-xl border border-orange-100 max-h-56 overflow-y-auto">
                  {searchResults.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => addItemToOrder(product)}
                      className="w-full px-5 py-3.5 text-left hover:bg-orange-50 transition-colors flex items-center justify-between border-b border-orange-50 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center text-sm">
                          🍽️
                        </div>
                        <span className="font-medium text-gray-800">{product.name}</span>
                      </div>
                      <span className="text-sm font-bold text-orange-600">{formatCurrency(product.price)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Items List */}
          <div className="border-2 border-orange-100 rounded-2xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-orange-50/50">
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase">Product</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase">Qty</th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Price</th>
                  <th className="px-4 py-3 text-right text-xs font-bold text-gray-500 uppercase">Total</th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-500 uppercase"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-orange-50">
                {orderForm.items.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-12 text-center">
                      <div className="text-gray-400">
                        <FiShoppingBag className="text-3xl mx-auto mb-2" />
                        <p className="font-medium">No products added yet</p>
                        <p className="text-sm">Search and add products above</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  orderForm.items.map((item, index) => (
                    <tr key={index} className="hover:bg-orange-50/30">
                      <td className="px-4 py-3 font-medium text-gray-800">{item.name}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => updateQuantity(index, -1)}
                            className="w-7 h-7 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-600 font-bold flex items-center justify-center transition-colors"
                          >
                            -
                          </button>
                          <span className="w-8 text-center font-bold text-gray-800">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(index, 1)}
                            className="w-7 h-7 rounded-lg bg-orange-100 hover:bg-orange-200 text-orange-600 font-bold flex items-center justify-center transition-colors"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-gray-600">{formatCurrency(item.price)}</td>
                      <td className="px-4 py-3 text-right font-bold text-gray-800">{formatCurrency(item.total)}</td>
                      <td className="px-4 py-3 text-center">
                        <button 
                          onClick={() => removeItem(index)} 
                          className="text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors"
                        >
                          <FiX />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="bg-orange-50/50 p-5 rounded-2xl space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium text-gray-800">{formatCurrency(calculateTotals().subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm items-center">
              <span className="text-gray-500">Discount</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={orderForm.discount}
                onChange={(e) => setOrderForm({ ...orderForm, discount: e.target.value })}
                className="w-28 text-right px-3 py-1.5 border-2 border-orange-200 rounded-xl focus:outline-none focus:border-orange-400 font-medium"
                placeholder="0.00"
              />
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Tax (10%)</span>
              <span className="text-gray-600">{formatCurrency(calculateTotals().tax)}</span>
            </div>
            <div className="flex justify-between text-xl font-black pt-3 border-t-2 border-orange-200">
              <span className="text-gray-800">Total</span>
              <span className="text-orange-600">{formatCurrency(calculateTotals().total)}</span>
            </div>
            <div className="flex justify-between text-sm items-center pt-2">
              <span className="text-gray-500">Paid Amount</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={orderForm.paid_amount}
                onChange={(e) => setOrderForm({ ...orderForm, paid_amount: e.target.value })}
                className="w-28 text-right px-3 py-1.5 border-2 border-orange-200 rounded-xl focus:outline-none focus:border-orange-400 font-medium"
                placeholder="0.00"
              />
            </div>
            {parseFloat(orderForm.paid_amount) > 0 && (
              <div className="flex justify-between text-sm text-green-600 font-bold">
                <span>Change Due</span>
                <span>
                  {formatCurrency(
                    Math.max(0, parseFloat(orderForm.paid_amount) - calculateTotals().total)
                  )}
                </span>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-bold text-gray-700 mb-2 block">Notes</label>
            <textarea
              value={orderForm.notes}
              onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
              rows="2"
              className="w-full px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
              placeholder="Any special instructions..."
            />
          </div>

          {/* Submit */}
          <button
            onClick={handleSubmitOrder}
            className="w-full relative group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg hover:from-orange-600 hover:to-red-600 transition-all flex items-center justify-center gap-2">
              <FiCheck className="text-xl" />
              Create Order
            </div>
          </button>
        </div>
      </Modal>

      {/* QR Scanner Modal */}
      <Modal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title="Scan QR Code"
        size="md"
      >
        <QRScanner
          onScan={(qrData) => {
            let qrCode = qrData;
            const match = qrData.match(/\/products\/scan\/(.+)$/);
            if (match) qrCode = match[1];
            products
              .scan(qrCode)
              .then((res) => {
                toast.success(`Product scanned: ${res.data.name}`);
                addItemToOrder(res.data);
                setQrModalOpen(false);
              })
              .catch(() => {
                toast.error('Product not found');
              });
          }}
          onClose={() => setQrModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default Orders;