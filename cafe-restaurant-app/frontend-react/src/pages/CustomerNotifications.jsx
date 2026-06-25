import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiBell, FiClock, FiCheckCircle, FiXCircle, FiAlertCircle, FiInbox } from 'react-icons/fi';
import { orders } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CustomerNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await orders.getAll();
        const myOrders = res.data.data.filter(o => o.user_id === user?.id);
        const notifs = myOrders.map(order => ({
          id: order.id,
          title: `Order #${order.order_number}`,
          message: `Status: ${order.status_label}`,
          time: order.ordered_at,
          status: order.status,
          read: false, // You can track read status from your data
        }));
        setNotifications(notifs.sort((a, b) => new Date(b.time) - new Date(a.time)));
      } catch (error) {
        toast.error('Error loading notifications');
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchOrders();
  }, [user]);

  const getStatusDetails = (status) => {
    switch (status) {
      case 'paid':
        return {
          icon: <FiCheckCircle className="text-2xl" />,
          bg: 'bg-emerald-100',
          text: 'text-emerald-700',
          border: 'border-emerald-200',
          badge: 'Paid',
          badgeBg: 'bg-emerald-500'
        };
      case 'cancelled':
        return {
          icon: <FiXCircle className="text-2xl" />,
          bg: 'bg-red-100',
          text: 'text-red-700',
          border: 'border-red-200',
          badge: 'Cancelled',
          badgeBg: 'bg-red-500'
        };
      case 'pending':
        return {
          icon: <FiClock className="text-2xl" />,
          bg: 'bg-amber-100',
          text: 'text-amber-700',
          border: 'border-amber-200',
          badge: 'Pending',
          badgeBg: 'bg-amber-500'
        };
      default:
        return {
          icon: <FiAlertCircle className="text-2xl" />,
          bg: 'bg-orange-100',
          text: 'text-orange-700',
          border: 'border-orange-200',
          badge: 'Processing',
          badgeBg: 'bg-orange-500'
        };
    }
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

  const formatDate = (iso) => {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 relative mx-auto mb-4">
            <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin"></div>
            <span className="absolute inset-0 flex items-center justify-center text-2xl">🔔</span>
          </div>
          <p className="text-orange-700 font-medium">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-orange-100 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link 
              to="/menu" 
              className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                <FiArrowLeft className="text-sm" />
              </div>
              <span className="font-medium text-sm">Back to Menu</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
              <FiBell className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-800">Notifications</h1>
              <p className="text-gray-500 text-sm">Stay updated with your orders</p>
            </div>
          </div>
        </div>

        {/* Notification Count Badge */}
        {notifications.length > 0 && (
          <div className="mb-6">
            <div className="inline-flex items-center gap-2 bg-white rounded-xl px-4 py-2 border border-orange-100 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></span>
              <span className="text-sm font-semibold text-gray-700">
                {notifications.length} Notification{notifications.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        )}

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-orange-100 p-12 text-center">
            <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center mx-auto mb-6">
              <FiInbox className="text-4xl text-orange-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Notifications</h3>
            <p className="text-gray-500 mb-6">You're all caught up! New notifications will appear here.</p>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200"
            >
              Browse Menu
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification, index) => {
              const statusDetails = getStatusDetails(notification.status);
              return (
                <div
                  key={notification.id}
                  className="group bg-white rounded-2xl border border-orange-100 p-5 hover:shadow-lg hover:shadow-orange-50 transition-all duration-300 hover:-translate-y-0.5"
                  style={{
                    animation: `slideIn 0.3s ease-out ${index * 0.1}s both`
                  }}
                >
                  <div className="flex items-start gap-4">
                    {/* Status Icon */}
                    <div className={`w-12 h-12 rounded-xl ${statusDetails.bg} flex items-center justify-center flex-shrink-0 ${statusDetails.text}`}>
                      {statusDetails.icon}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <h3 className="font-bold text-gray-800 truncate">
                          {notification.title}
                        </h3>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${statusDetails.badgeBg} text-white whitespace-nowrap shadow-lg`}>
                          {statusDetails.badge}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <FiClock className="text-xs" />
                        <span>{formatTime(notification.time)}</span>
                        <span className="text-gray-300">•</span>
                        <span>{formatDate(notification.time)}</span>
                      </div>
                    </div>

                    {/* Unread Indicator */}
                    {!notification.read && (
                      <div className="w-2.5 h-2.5 rounded-full bg-orange-500 flex-shrink-0 mt-2 shadow-lg shadow-orange-200"></div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer Actions */}
        {notifications.length > 0 && (
          <div className="mt-8 text-center">
            <button
              onClick={() => toast.success('All notifications marked as read')}
              className="text-sm font-medium text-orange-600 hover:text-orange-700 transition-colors"
            >
              Mark All as Read
            </button>
          </div>
        )}
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerNotifications;