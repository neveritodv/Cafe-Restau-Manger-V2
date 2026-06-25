import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FiBell, FiRefreshCw, FiUser, FiSettings, FiLogOut, FiChevronDown, FiCheck, FiTrash2 } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import { orders, stock } from '../../api/endpoints';
import toast from 'react-hot-toast';

const Header = ({ title, onRefresh }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const intervalRef = useRef(null);
  const dropdownRef = useRef(null);
  const notificationRef = useRef(null);

  const [preferences, setPreferences] = useState({
    newOrders: true,
    lowStock: true,
    systemUpdates: true,
  });

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const savedPrefs = localStorage.getItem('notification_preferences');
    if (savedPrefs) {
      try { setPreferences(JSON.parse(savedPrefs)); } catch {}
    }
    const savedNotifs = localStorage.getItem('notifications');
    if (savedNotifs) {
      try { setNotifications(JSON.parse(savedNotifs)); } catch {}
    }
    const handleClear = () => {
      setNotifications([]);
      setUnreadCount(0);
    };
    window.addEventListener('notifications-cleared', handleClear);
    return () => window.removeEventListener('notifications-cleared', handleClear);
  }, []);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  const fetchNotifications = async () => {
    if (!preferences.newOrders && !preferences.lowStock && !preferences.systemUpdates) return;

    try {
      const newNotifications = [];

      if (preferences.newOrders) {
        const ordersRes = await orders.getAll({ limit: 5 });
        const recentOrders = ordersRes.data.data || [];
        recentOrders.forEach(order => {
          const id = `order-${order.id}`;
          if (!notifications.some(n => n.id === id)) {
            newNotifications.push({
              id,
              type: 'new_order',
              message: `New order #${order.order_number}`,
              time: order.ordered_at,
              read: false,
              data: order,
            });
          }
        });
      }

      if (preferences.lowStock) {
        const stockRes = await stock.getAlerts();
        const lowStockItems = stockRes.data || [];
        lowStockItems.forEach(product => {
          const id = `stock-${product.id}`;
          if (!notifications.some(n => n.id === id)) {
            newNotifications.push({
              id,
              type: 'low_stock',
              message: `Low stock: ${product.name} (${product.stock_quantity})`,
              time: new Date().toISOString(),
              read: false,
              data: product,
            });
          }
        });
      }

      if (newNotifications.length > 0) {
        setNotifications(prev => {
          const combined = [...newNotifications, ...prev];
          const limited = combined.slice(0, 50);
          localStorage.setItem('notifications', JSON.stringify(limited));
          return limited;
        });
      }
    } catch (error) {
      console.error('Error fetching notifications', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    intervalRef.current = setInterval(fetchNotifications, 30000);
    return () => clearInterval(intervalRef.current);
  }, [preferences]);

  const markAsRead = (id) => {
    setNotifications(prev => {
      const updated = prev.map(n => (n.id === id ? { ...n, read: true } : n));
      localStorage.setItem('notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const markAllAsRead = () => {
    if (notifications.length === 0) return;
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      localStorage.setItem('notifications', JSON.stringify(updated));
      return updated;
    });
    toast.success('All notifications marked as read');
  };

  const clearAllNotifications = () => {
    if (notifications.length === 0) return;
    setNotifications([]);
    localStorage.removeItem('notifications');
    window.dispatchEvent(new Event('notifications-cleared'));
    toast.success('All notifications cleared');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const formatTime = (iso) => {
    const diff = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <header className="bg-white/90 backdrop-blur-xl border-b border-orange-100 px-6 lg:px-8 py-3 flex items-center justify-between sticky top-0 z-20 shadow-sm">
      {/* Left Side */}
      <div className="flex items-center gap-4">
        <Link to="/admin" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-orange-200 group-hover:shadow-orange-300 transition-all">
            MK
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-black text-gray-800 tracking-tight">
              MARCO <span className="text-orange-500">KESH</span>
            </h1>
            <p className="text-xs text-gray-400 -mt-0.5">Admin Panel</p>
          </div>
        </Link>
        
        <div className="hidden md:block h-8 w-px bg-orange-200"></div>
        
        <div>
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
          <p className="text-xs text-gray-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-1">
        {/* Refresh Button */}
        {onRefresh && (
          <button
            onClick={() => { onRefresh(); fetchNotifications(); }}
            className="p-2.5 text-gray-400 hover:text-orange-500 rounded-xl hover:bg-orange-50 transition-all"
            title="Refresh"
          >
            <FiRefreshCw className="text-lg" />
          </button>
        )}

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2.5 text-gray-400 hover:text-orange-500 rounded-xl hover:bg-orange-50 transition-all"
          >
            <FiBell className="text-xl" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-lg">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-orange-100 overflow-hidden z-50">
              {/* Notifications Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50">
                <div>
                  <span className="font-bold text-gray-800">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="ml-2 text-xs font-bold text-orange-600">({unreadCount} new)</span>
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); markAllAsRead(); }}
                      className="p-1.5 text-orange-500 hover:bg-orange-100 rounded-lg transition-colors"
                      title="Mark all as read"
                    >
                      <FiCheck className="text-sm" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); clearAllNotifications(); }}
                      className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors"
                      title="Clear all"
                    >
                      <FiTrash2 className="text-sm" />
                    </button>
                  </div>
                )}
              </div>

              {/* Notifications List */}
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-12 text-center">
                    <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center mx-auto mb-3">
                      <FiBell className="text-orange-400 text-lg" />
                    </div>
                    <p className="text-gray-400 text-sm font-medium">No notifications</p>
                    <p className="text-gray-300 text-xs">You're all caught up!</p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`px-5 py-3.5 border-b border-orange-50 hover:bg-orange-50/50 transition-colors cursor-pointer ${
                        !n.read ? 'bg-orange-50/30 border-l-2 border-l-orange-500' : ''
                      }`}
                      onClick={() => markAsRead(n.id)}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                          n.type === 'new_order' ? 'bg-blue-100' : 'bg-red-100'
                        }`}>
                          {n.type === 'new_order' ? '📋' : '⚠️'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm ${!n.read ? 'font-semibold text-gray-800' : 'text-gray-600'}`}>
                            {n.message}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-gray-400">{formatTime(n.time)}</span>
                            <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                              n.type === 'new_order' 
                                ? 'bg-blue-100 text-blue-700' 
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {n.type === 'new_order' ? 'Order' : 'Stock'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 pl-3 ml-1 border-l border-orange-200 focus:outline-none hover:bg-orange-50 rounded-xl px-2 py-1.5 transition-colors"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-orange-200 overflow-hidden">
              {user?.avatar_url ? (
                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                getInitials(user?.name)
              )}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-bold text-gray-700 leading-tight">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
            <FiChevronDown className={`text-gray-400 text-sm transition-transform ${showDropdown ? 'rotate-180' : ''}`} />
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-orange-100 overflow-hidden z-50">
              <div className="px-4 py-3.5 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50">
                <p className="font-bold text-gray-800">{user?.name}</p>
                <p className="text-xs text-gray-400">{user?.email}</p>
              </div>
              <div className="py-1.5">
                <Link
                  to="/admin/profile"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors"
                  onClick={() => setShowDropdown(false)}
                >
                  <FiUser className="text-orange-400" /> My Profile
                </Link>
                <Link
                  to="/admin/notifications"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors"
                  onClick={() => setShowDropdown(false)}
                >
                  <FiBell className="text-orange-400" /> Notifications
                </Link>
                <Link
                  to="/admin/settings"
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors"
                  onClick={() => setShowDropdown(false)}
                >
                  <FiSettings className="text-orange-400" /> Settings
                </Link>
                <hr className="my-1 border-orange-100" />
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors w-full text-left"
                >
                  <FiLogOut /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;