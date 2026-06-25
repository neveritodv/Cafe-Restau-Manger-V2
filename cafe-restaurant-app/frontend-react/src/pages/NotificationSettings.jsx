import React, { useState, useEffect } from 'react';
import { FiSave, FiBell, FiPackage, FiShoppingCart, FiRefreshCw, FiTrash2, FiCheckCircle, FiX, FiBellOff, FiVolume2, FiSmartphone, FiMonitor } from 'react-icons/fi';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import toast from 'react-hot-toast';

const NotificationSettings = () => {
  const [preferences, setPreferences] = useState({
    newOrders: true,
    lowStock: true,
    systemUpdates: true,
    emailNotifications: false,
    soundAlerts: true,
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('preferences');

  useEffect(() => {
    const savedPrefs = localStorage.getItem('notification_preferences');
    if (savedPrefs) {
      try { setPreferences(JSON.parse(savedPrefs)); } catch {}
    }
    const savedNotifs = localStorage.getItem('notifications');
    if (savedNotifs) {
      try { setNotifications(JSON.parse(savedNotifs)); } catch {}
    }
    setLoading(false);
  }, []);

  const handleToggle = (key) => {
    setPreferences(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const savePreferences = () => {
    setSaving(true);
    localStorage.setItem('notification_preferences', JSON.stringify(preferences));
    setTimeout(() => {
      toast.success('Notification preferences saved! 🔔');
      setSaving(false);
    }, 500);
  };

  const clearAllNotifications = () => {
    if (window.confirm('Delete all notifications? This action cannot be undone.')) {
      setNotifications([]);
      localStorage.removeItem('notifications');
      window.dispatchEvent(new Event('notifications-cleared'));
      toast.success('All notifications cleared');
    }
  };

  const markAllAsRead = () => {
    if (notifications.length === 0) {
      toast.error('No notifications to mark as read');
      return;
    }
    const updated = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updated);
    localStorage.setItem('notifications', JSON.stringify(updated));
    toast.success('All notifications marked as read ✅');
  };

  const deleteSingleNotification = (id) => {
    const updated = notifications.filter(n => n.id !== id);
    setNotifications(updated);
    localStorage.setItem('notifications', JSON.stringify(updated));
    toast.success('Notification deleted');
  };

  const formatDate = (iso) => {
    const date = new Date(iso);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        <Sidebar />
        <div className="flex-1 ml-64 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-orange-700 font-medium">Loading settings...</p>
          </div>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto">
        <Header title="Notification Settings" />
        <main className="p-6 lg:p-8 max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
                <FiBell className="text-white text-xl" />
              </div>
              <div>
                <h1 className="text-3xl font-black text-gray-800">Notifications</h1>
                <p className="text-gray-500 text-sm">Manage your alert preferences</p>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex gap-2 mb-8 bg-white rounded-2xl p-1.5 border border-orange-100 shadow-sm">
            {[
              { id: 'preferences', label: 'Preferences', icon: '⚙️' },
              { id: 'history', label: 'History', icon: '📋', badge: notifications.length },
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
                {tab.badge > 0 && (
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === tab.id 
                      ? 'bg-white/20 text-white' 
                      : 'bg-orange-100 text-orange-600'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Preferences Tab */}
          {activeTab === 'preferences' && (
            <div className="space-y-6">
              {/* Notification Types */}
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                    <FiBell className="text-orange-600 text-lg" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-800">Alert Types</h2>
                    <p className="text-sm text-gray-400">Choose which notifications you receive</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* New Orders */}
                  <div className="flex items-center justify-between p-5 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
                        <FiShoppingCart className="text-white text-lg" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">New Orders</p>
                        <p className="text-sm text-gray-500">Get alerted for every new order</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggle('newOrders')}
                      className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                        preferences.newOrders 
                          ? 'bg-gradient-to-r from-green-400 to-emerald-500 shadow-lg shadow-green-200' 
                          : 'bg-gray-300'
                      }`}
                    >
                      <span className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${
                        preferences.newOrders ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  {/* Low Stock */}
                  <div className="flex items-center justify-between p-5 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-500 to-pink-500 flex items-center justify-center shadow-lg shadow-red-200">
                        <FiPackage className="text-white text-lg" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">Low Stock Alerts</p>
                        <p className="text-sm text-gray-500">Warn when products run low</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggle('lowStock')}
                      className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                        preferences.lowStock 
                          ? 'bg-gradient-to-r from-green-400 to-emerald-500 shadow-lg shadow-green-200' 
                          : 'bg-gray-300'
                      }`}
                    >
                      <span className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${
                        preferences.lowStock ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  {/* System Updates */}
                  <div className="flex items-center justify-between p-5 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-200">
                        <FiRefreshCw className="text-white text-lg" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">System Updates</p>
                        <p className="text-sm text-gray-500">Updates and maintenance notices</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggle('systemUpdates')}
                      className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                        preferences.systemUpdates 
                          ? 'bg-gradient-to-r from-green-400 to-emerald-500 shadow-lg shadow-green-200' 
                          : 'bg-gray-300'
                      }`}
                    >
                      <span className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${
                        preferences.systemUpdates ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Delivery Methods */}
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                    <FiSmartphone className="text-amber-600 text-lg" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-800">Delivery Methods</h2>
                    <p className="text-sm text-gray-400">How you want to be notified</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Email Notifications */}
                  <div className="flex items-center justify-between p-5 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center shadow-lg shadow-gray-200">
                        <FiMonitor className="text-white text-lg" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">Email Notifications</p>
                        <p className="text-sm text-gray-500">Receive alerts via email</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggle('emailNotifications')}
                      className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                        preferences.emailNotifications 
                          ? 'bg-gradient-to-r from-green-400 to-emerald-500 shadow-lg shadow-green-200' 
                          : 'bg-gray-300'
                      }`}
                    >
                      <span className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${
                        preferences.emailNotifications ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>

                  {/* Sound Alerts */}
                  <div className="flex items-center justify-between p-5 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg shadow-yellow-200">
                        <FiVolume2 className="text-white text-lg" />
                      </div>
                      <div>
                        <p className="font-bold text-gray-800">Sound Alerts</p>
                        <p className="text-sm text-gray-500">Play sound for new notifications</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggle('soundAlerts')}
                      className={`relative w-14 h-8 rounded-full transition-all duration-300 ${
                        preferences.soundAlerts 
                          ? 'bg-gradient-to-r from-green-400 to-emerald-500 shadow-lg shadow-green-200' 
                          : 'bg-gray-300'
                      }`}
                    >
                      <span className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 ${
                        preferences.soundAlerts ? 'translate-x-7' : 'translate-x-1'
                      }`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end">
                <button
                  onClick={savePreferences}
                  disabled={saving}
                  className="relative group"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative px-8 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 flex items-center gap-2">
                    {saving ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <FiSave className="text-lg" />
                        Save Preferences
                      </>
                    )}
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                    <FiBell className="text-orange-600 text-lg" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-gray-800">Notification History</h2>
                    <p className="text-sm text-gray-400">
                      {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
                      {unreadCount > 0 && ` · ${unreadCount} unread`}
                    </p>
                  </div>
                </div>
                {notifications.length > 0 && (
                  <div className="flex gap-2">
                    <button
                      onClick={markAllAsRead}
                      className="px-4 py-2 bg-orange-50 text-orange-600 rounded-xl text-sm font-semibold hover:bg-orange-100 transition-colors flex items-center gap-1.5"
                    >
                      <FiCheckCircle className="text-sm" />
                      Read All
                    </button>
                    <button
                      onClick={clearAllNotifications}
                      className="px-4 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors flex items-center gap-1.5"
                    >
                      <FiTrash2 className="text-sm" />
                      Clear All
                    </button>
                  </div>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-2xl bg-orange-100 flex items-center justify-center mx-auto mb-4">
                    <FiBellOff className="text-3xl text-orange-400" />
                  </div>
                  <p className="text-gray-500 font-medium text-lg mb-2">No Notifications</p>
                  <p className="text-gray-400 text-sm">You're all caught up!</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                  {notifications.map((n, index) => (
                    <div
                      key={n.id}
                      className={`group flex items-start gap-4 p-4 rounded-2xl transition-all hover:shadow-sm ${
                        !n.read 
                          ? 'bg-orange-50/70 border border-orange-200' 
                          : 'bg-gray-50/50 border border-transparent'
                      }`}
                      style={{
                        animation: `slideIn 0.3s ease-out ${index * 0.05}s both`
                      }}
                    >
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        n.type === 'new_order' ? 'bg-blue-100' :
                        n.type === 'low_stock' ? 'bg-red-100' :
                        'bg-gray-100'
                      }`}>
                        {n.type === 'new_order' && <FiShoppingCart className="text-blue-600" />}
                        {n.type === 'low_stock' && <FiPackage className="text-red-600" />}
                        {!n.type && <FiBell className="text-gray-600" />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${!n.read ? 'font-bold text-gray-800' : 'text-gray-600'}`}>
                          {n.message}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-xs text-gray-400">{formatDate(n.time)}</span>
                          {n.type === 'new_order' && (
                            <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                              Order
                            </span>
                          )}
                          {n.type === 'low_stock' && (
                            <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                              Low Stock
                            </span>
                          )}
                          {!n.read && (
                            <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                              New
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {!n.read && (
                          <button
                            onClick={() => {
                              const updated = notifications.map(notif =>
                                notif.id === n.id ? { ...notif, read: true } : notif
                              );
                              setNotifications(updated);
                              localStorage.setItem('notifications', JSON.stringify(updated));
                            }}
                            className="p-2 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                            title="Mark as read"
                          >
                            <FiCheckCircle className="text-sm" />
                          </button>
                        )}
                        <button
                          onClick={() => deleteSingleNotification(n.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <FiX className="text-sm" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default NotificationSettings;