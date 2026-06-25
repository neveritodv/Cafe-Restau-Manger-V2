import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import { 
  FiUser, FiMail, FiShield, FiCalendar, FiEdit3, FiPhone, 
  FiMapPin, FiAward, FiActivity, FiClock, FiStar, FiSettings,
  FiLock
} from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  const getRoleDetails = (role) => {
    const roles = {
      admin: { 
        label: 'Administrator', 
        color: 'from-purple-500 to-indigo-500',
        bg: 'bg-purple-100',
        text: 'text-purple-700',
        icon: '👑',
        border: 'border-purple-200'
      },
      manager: { 
        label: 'Manager', 
        color: 'from-blue-500 to-cyan-500',
        bg: 'bg-blue-100',
        text: 'text-blue-700',
        icon: '⭐',
        border: 'border-blue-200'
      },
      staff: { 
        label: 'Staff', 
        color: 'from-green-500 to-emerald-500',
        bg: 'bg-green-100',
        text: 'text-green-700',
        icon: '👨‍🍳',
        border: 'border-green-200'
      },
      customer: { 
        label: 'Customer', 
        color: 'from-orange-500 to-red-500',
        bg: 'bg-orange-100',
        text: 'text-orange-700',
        icon: '🍽️',
        border: 'border-orange-200'
      },
    };
    return roles[role] || roles.customer;
  };

  const roleDetails = getRoleDetails(user?.role);
  const memberSince = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : 'N/A';

  return (
    <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto">
        <Header title="My Profile" />
        <main className="p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            {/* Profile Hero Card */}
            <div className="bg-white rounded-3xl shadow-sm border border-orange-100 overflow-hidden mb-6">
              {/* Cover Image */}
              <div className="h-40 bg-gradient-to-r from-orange-400 via-red-400 to-pink-400 relative overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-0 right-0 w-80 h-80 bg-white/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
                  <div className="absolute top-1/2 left-1/2 w-48 h-48 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
                </div>
                <div className="absolute inset-0" style={{
                  backgroundImage: 'radial-gradient(circle at 20px 20px, rgba(255,255,255,0.1) 1px, transparent 1px)',
                  backgroundSize: '40px 40px'
                }}></div>
              </div>

              {/* Profile Info */}
              <div className="px-8 pb-8">
                <div className="flex flex-col sm:flex-row items-start gap-6 -mt-16 mb-6">
                  {/* Avatar */}
                  <div className="relative group">
                    <div className={`w-32 h-32 rounded-3xl bg-gradient-to-br ${roleDetails.color} flex items-center justify-center text-white text-5xl font-black shadow-2xl border-4 border-white overflow-hidden`}>
                      {user?.avatar_url ? (
                        <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        user?.name?.charAt(0)?.toUpperCase() || 'U'
                      )}
                    </div>
                    <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-xl shadow-lg border-2 border-orange-200 flex items-center justify-center hover:bg-orange-50 transition-all hover:scale-110">
                      <FiEdit3 className="text-orange-500" />
                    </button>
                  </div>

                  {/* Name & Role */}
                  <div className="flex-1 pt-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <h1 className="text-3xl font-black text-gray-800 mb-2">
                          {user?.name || 'Admin User'}
                        </h1>
                        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full ${roleDetails.bg} ${roleDetails.text} border ${roleDetails.border} text-sm font-bold`}>
                          <span>{roleDetails.icon}</span>
                          <span>{roleDetails.label}</span>
                        </div>
                      </div>
                      <Link
                        to="/settings"
                        className="px-5 py-2.5 border-2 border-orange-200 rounded-xl text-sm font-semibold text-orange-600 hover:bg-orange-50 transition-colors flex items-center gap-2"
                      >
                        <FiSettings className="text-sm" />
                        Edit Profile
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 bg-white rounded-2xl p-1.5 border border-orange-100 shadow-sm">
              {[
                { id: 'overview', label: 'Overview', icon: '📊' },
                { id: 'activity', label: 'Activity', icon: '📋' },
                { id: 'security', label: 'Security', icon: '🔒' },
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

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                  <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
                    <FiUser className="text-orange-500" />
                    Personal Information
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-4 p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors group">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <FiUser className="text-orange-500 text-lg" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Full Name</p>
                        <p className="font-bold text-gray-800">{user?.name || 'Not set'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors group">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <FiMail className="text-orange-500 text-lg" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Email</p>
                        <p className="font-bold text-gray-800">{user?.email || 'Not set'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors group">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <FiShield className="text-orange-500 text-lg" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Role</p>
                        <p className="font-bold text-gray-800 flex items-center gap-2">
                          <span>{roleDetails.icon}</span>
                          {roleDetails.label}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors group">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <FiPhone className="text-orange-500 text-lg" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Phone</p>
                        <p className="font-bold text-gray-800">{user?.phone || 'Not set'}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors group">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <FiCalendar className="text-orange-500 text-lg" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Member Since</p>
                        <p className="font-bold text-gray-800">{memberSince}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors group">
                      <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow">
                        <FiMapPin className="text-orange-500 text-lg" />
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Location</p>
                        <p className="font-bold text-gray-800">{user?.location || 'Not set'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm text-center">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-orange-200">
                      <FiStar className="text-white text-lg" />
                    </div>
                    <p className="text-2xl font-black text-gray-800">4.9</p>
                    <p className="text-xs text-gray-400 font-medium">Rating</p>
                  </div>
                  <div className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm text-center">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-amber-200">
                      <FiActivity className="text-white text-lg" />
                    </div>
                    <p className="text-2xl font-black text-gray-800">1.2K</p>
                    <p className="text-xs text-gray-400 font-medium">Orders Handled</p>
                  </div>
                  <div className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm text-center">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-green-200">
                      <FiClock className="text-white text-lg" />
                    </div>
                    <p className="text-2xl font-black text-gray-800">98%</p>
                    <p className="text-xs text-gray-400 font-medium">Efficiency</p>
                  </div>
                  <div className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm text-center">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center mx-auto mb-3 shadow-lg shadow-purple-200">
                      <FiAward className="text-white text-lg" />
                    </div>
                    <p className="text-2xl font-black text-gray-800">12</p>
                    <p className="text-xs text-gray-400 font-medium">Achievements</p>
                  </div>
                </div>
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
                  <FiActivity className="text-orange-500" />
                  Recent Activity
                </h2>
                <div className="space-y-4">
                  {[
                    { action: 'Updated menu item "Grilled Salmon"', time: '2 hours ago', icon: '🍽️', color: 'bg-blue-100' },
                    { action: 'Processed order #1234', time: '4 hours ago', icon: '📋', color: 'bg-green-100' },
                    { action: 'Added new staff member', time: 'Yesterday', icon: '👤', color: 'bg-purple-100' },
                    { action: 'Updated notification settings', time: '2 days ago', icon: '🔔', color: 'bg-amber-100' },
                    { action: 'Generated monthly report', time: '3 days ago', icon: '📊', color: 'bg-red-100' },
                  ].map((activity, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-orange-50/50 rounded-2xl hover:bg-orange-50 transition-colors">
                      <div className={`w-10 h-10 rounded-xl ${activity.color} flex items-center justify-center text-lg`}>
                        {activity.icon}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-gray-800">{activity.action}</p>
                        <p className="text-xs text-gray-400">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="space-y-6">
                <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                  <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
                    <FiShield className="text-orange-500" />
                    Security Settings
                  </h2>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-5 bg-orange-50/50 rounded-2xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                          <FiShield className="text-green-600 text-lg" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">Two-Factor Authentication</p>
                          <p className="text-sm text-gray-500">Add an extra layer of security</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-bold hover:bg-green-600 transition-all shadow-lg shadow-green-200">
                        Enable
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-5 bg-orange-50/50 rounded-2xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                          <FiLock className="text-blue-600 text-lg" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">Password</p>
                          <p className="text-sm text-gray-500">Last changed 30 days ago</p>
                        </div>
                      </div>
                      <Link
                        to="/settings"
                        className="px-4 py-2 bg-orange-500 text-white rounded-xl text-sm font-bold hover:bg-orange-600 transition-all shadow-lg shadow-orange-200"
                      >
                        Change
                      </Link>
                    </div>

                    <div className="flex items-center justify-between p-5 bg-orange-50/50 rounded-2xl">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                          <FiActivity className="text-purple-600 text-lg" />
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">Active Sessions</p>
                          <p className="text-sm text-gray-500">2 active sessions</p>
                        </div>
                      </div>
                      <button className="px-4 py-2 border-2 border-orange-200 text-orange-600 rounded-xl text-sm font-bold hover:bg-orange-50 transition-all">
                        Manage
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;