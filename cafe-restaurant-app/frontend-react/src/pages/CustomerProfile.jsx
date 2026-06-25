import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiUser, FiMail, FiShield, FiPhone, FiMapPin, FiCalendar, FiEdit3, FiAward, FiCreditCard } from 'react-icons/fi';

const CustomerProfile = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full text-center border border-orange-100">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-100 to-amber-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🔒</span>
          </div>
          <h2 className="text-2xl font-black text-gray-800 mb-2">Sign In Required</h2>
          <p className="text-gray-500 mb-6">Please sign in to view your profile</p>
          <Link 
            to="/login" 
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const getRoleDetails = (role) => {
    const roles = {
      admin: { 
        label: 'Administrator', 
        color: 'from-purple-500 to-indigo-500',
        bg: 'bg-purple-100',
        text: 'text-purple-700',
        icon: '👑'
      },
      manager: { 
        label: 'Manager', 
        color: 'from-blue-500 to-cyan-500',
        bg: 'bg-blue-100',
        text: 'text-blue-700',
        icon: '⭐'
      },
      customer: { 
        label: 'Customer', 
        color: 'from-orange-500 to-red-500',
        bg: 'bg-orange-100',
        text: 'text-orange-700',
        icon: '🍽️'
      },
      user: { 
        label: 'Customer', 
        color: 'from-orange-500 to-red-500',
        bg: 'bg-orange-100',
        text: 'text-orange-700',
        icon: '🍽️'
      }
    };
    return roles[role] || roles.customer;
  };

  const roleDetails = getRoleDetails(user?.role);

  const memberSince = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'N/A';

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-orange-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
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

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Hero Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-orange-100 overflow-hidden mb-6">
          {/* Cover */}
          <div className="h-32 bg-gradient-to-r from-orange-400 via-red-400 to-pink-400 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
            </div>
          </div>

          {/* Profile Info */}
          <div className="px-6 pb-6">
            <div className="flex flex-col sm:flex-row items-start gap-4 -mt-12 mb-6">
              {/* Avatar */}
              <div className="relative">
                <div className={`w-24 h-24 rounded-2xl bg-gradient-to-br ${roleDetails.color} flex items-center justify-center text-white font-black text-3xl shadow-2xl border-4 border-white overflow-hidden`}>
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    getInitials(user?.name)
                  )}
                </div>
                <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-lg shadow-lg border border-orange-100 flex items-center justify-center hover:bg-orange-50 transition-colors">
                  <FiEdit3 className="text-xs text-orange-500" />
                </button>
              </div>

              {/* Name & Role */}
              <div className="flex-1 pt-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-2xl font-black text-gray-800 mb-1">
                      {user?.name || 'User'}
                    </h1>
                    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${roleDetails.bg} ${roleDetails.text} text-sm font-bold`}>
                      <span>{roleDetails.icon}</span>
                      <span>{roleDetails.label}</span>
                    </div>
                  </div>
                  <button className="px-4 py-2 border-2 border-orange-200 rounded-xl text-sm font-semibold text-orange-600 hover:bg-orange-50 transition-colors">
                    Edit Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Personal Information */}
          <div className="bg-white rounded-2xl p-6 border border-orange-100 shadow-sm">
            <h2 className="text-lg font-black text-gray-800 mb-4 flex items-center gap-2">
              <FiUser className="text-orange-500" />
              Personal Info
            </h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-orange-50/50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <FiUser className="text-orange-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Full Name</p>
                  <p className="font-bold text-gray-800">{user?.name || 'Not set'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-orange-50/50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <FiMail className="text-orange-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Email</p>
                  <p className="font-bold text-gray-800">{user?.email || 'Not set'}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-orange-50/50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <FiPhone className="text-orange-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Phone</p>
                  <p className="font-bold text-gray-800">{user?.phone || 'Not set'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-white rounded-2xl p-6 border border-orange-100 shadow-sm">
            <h2 className="text-lg font-black text-gray-800 mb-4 flex items-center gap-2">
              <FiShield className="text-orange-500" />
              Account Info
            </h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-orange-50/50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <FiShield className="text-orange-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Role</p>
                  <p className="font-bold text-gray-800 capitalize flex items-center gap-2">
                    <span>{roleDetails.icon}</span>
                    {roleDetails.label}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-orange-50/50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <FiCalendar className="text-orange-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Member Since</p>
                  <p className="font-bold text-gray-800">{memberSince}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-orange-50/50 rounded-xl">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-sm">
                  <FiAward className="text-orange-500" />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Loyalty Points</p>
                  <p className="font-bold text-gray-800">{user?.loyalty_points || 0} pts</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl p-6 border border-orange-100 shadow-sm">
          <h2 className="text-lg font-black text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              to="/orders"
              className="flex flex-col items-center gap-2 p-4 bg-orange-50/50 rounded-xl hover:bg-orange-100 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200 group-hover:shadow-orange-300 transition-all">
                <span className="text-xl">📋</span>
              </div>
              <span className="text-sm font-semibold text-gray-700">My Orders</span>
            </Link>

            <Link
              to="/notifications"
              className="flex flex-col items-center gap-2 p-4 bg-orange-50/50 rounded-xl hover:bg-orange-100 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-200 group-hover:shadow-amber-300 transition-all">
                <span className="text-xl">🔔</span>
              </div>
              <span className="text-sm font-semibold text-gray-700">Notifications</span>
            </Link>

            <button
              onClick={() => {}}
              className="flex flex-col items-center gap-2 p-4 bg-orange-50/50 rounded-xl hover:bg-orange-100 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-200 group-hover:shadow-green-300 transition-all">
                <FiCreditCard className="text-white text-lg" />
              </div>
              <span className="text-sm font-semibold text-gray-700">Payments</span>
            </button>

            <Link
              to="/settings"
              className="flex flex-col items-center gap-2 p-4 bg-orange-50/50 rounded-xl hover:bg-orange-100 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gray-500 to-gray-600 flex items-center justify-center shadow-lg shadow-gray-200 group-hover:shadow-gray-300 transition-all">
                <span className="text-xl">⚙️</span>
              </div>
              <span className="text-sm font-semibold text-gray-700">Settings</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerProfile;