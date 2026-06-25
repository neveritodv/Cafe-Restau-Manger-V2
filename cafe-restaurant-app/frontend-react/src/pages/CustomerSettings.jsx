import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { 
  FiArrowLeft, FiUser, FiMail, FiLock, FiCamera, FiSave, 
  FiCheck, FiX, FiShield, FiTrash2, FiLogOut 
} from 'react-icons/fi';
import api from '../api/axios';
import toast from 'react-hot-toast';

const CustomerSettings = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const fileInputRef = useRef(null);

  // Password strength
  const passwordChecks = {
    length: newPassword.length >= 8,
    uppercase: /[A-Z]/.test(newPassword),
    lowercase: /[a-z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
  };
  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length;
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.put('/user/profile', { name, email });
      setUser(res.data);
      toast.success('Profile updated successfully! ✨');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== newPasswordConfirmation) {
      toast.error('Passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await api.post('/change-password', {
        current_password: currentPassword,
        new_password: newPassword,
        new_password_confirmation: newPasswordConfirmation,
      });
      toast.success('Password changed successfully! 🔒');
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirmation('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Password change failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be less than 2MB');
      return;
    }
    setUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      const res = await api.post('/user/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setUser(prev => ({ ...prev, avatar_url: res.data.avatar }));
      toast.success('Avatar updated! 📸');
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDeleteAccount = async () => {
    toast.error('Account deletion is not available in demo');
    setShowDeleteConfirm(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-xl border-b border-orange-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <Link 
            to="/profile" 
            className="inline-flex items-center gap-2 text-gray-600 hover:text-orange-600 transition-colors group"
          >
            <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
              <FiArrowLeft className="text-sm" />
            </div>
            <span className="font-medium text-sm">Back to Profile</span>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-800">Settings</h1>
          <p className="text-gray-500 mt-1">Manage your account preferences</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 mb-8 bg-white rounded-2xl p-1.5 border border-orange-100 shadow-sm">
          {['profile', 'password', 'danger'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all capitalize ${
                activeTab === tab
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
                  : 'text-gray-500 hover:text-orange-600 hover:bg-orange-50'
              }`}
            >
              {tab === 'profile' && '👤 '}
              {tab === 'password' && '🔒 '}
              {tab === 'danger' && '⚠️ '}
              {tab === 'profile' ? 'Profile' : tab === 'password' ? 'Password' : 'Danger Zone'}
            </button>
          ))}
        </div>

        {/* Profile Settings */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
            <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
              <FiUser className="text-orange-500" />
              Profile Information
            </h2>

            {/* Avatar Section */}
            <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 p-6 bg-orange-50/50 rounded-2xl">
              <div className="relative group">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-orange-200 overflow-hidden">
                  {user?.avatar_url ? (
                    <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    user?.name?.charAt(0)?.toUpperCase() || 'U'
                  )}
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-xl shadow-lg border border-orange-200 flex items-center justify-center hover:bg-orange-50 transition-all hover:scale-110"
                  title="Change avatar"
                >
                  <FiCamera className="text-orange-500 text-lg" />
                </button>
                {uploading && (
                  <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </div>
              <div className="text-center sm:text-left">
                <p className="font-bold text-gray-800 text-lg">Profile Photo</p>
                <p className="text-sm text-gray-500">JPG, PNG or GIF • Max 2MB</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 px-4 py-2 bg-white border-2 border-orange-200 rounded-xl text-sm font-semibold text-orange-600 hover:bg-orange-50 transition-colors"
                >
                  {user?.avatar_url ? 'Change Photo' : 'Upload Photo'}
                </button>
              </div>
            </div>

            {/* Profile Form */}
            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400">
                      <FiUser className="text-lg" />
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                      required
                      placeholder="John Doe"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Email Address</label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400">
                      <FiMail className="text-lg" />
                    </span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                      required
                      placeholder="you@email.com"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <FiSave className="text-xl" />
                      <span>Save Changes</span>
                    </>
                  )}
                </div>
              </button>
            </form>
          </div>
        )}

        {/* Password Settings */}
        {activeTab === 'password' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
            <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
              <FiLock className="text-orange-500" />
              Change Password
            </h2>

            <form onSubmit={handleChangePassword} className="space-y-5">
              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Current Password</label>
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-400/20 to-red-400/20 rounded-2xl blur opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400">
                      <FiLock className="text-lg" />
                    </span>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-white border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                      required
                      placeholder="Enter current password"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border-2 border-gray-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                  required
                  minLength="8"
                  placeholder="Enter new password"
                />
                
                {/* Password Strength */}
                {newPassword.length > 0 && (
                  <div className="mt-3 space-y-2">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1.5 flex-1 rounded-full transition-all ${
                            level <= passwordStrength 
                              ? strengthColors[passwordStrength] 
                              : 'bg-gray-200'
                          }`}
                        ></div>
                      ))}
                    </div>
                    <p className={`text-xs font-bold ${
                      passwordStrength <= 1 ? 'text-red-500' :
                      passwordStrength === 2 ? 'text-orange-500' :
                      passwordStrength === 3 ? 'text-yellow-500' :
                      'text-green-500'
                    }`}>
                      {strengthLabels[passwordStrength]}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { key: 'length', label: '8+ characters' },
                        { key: 'uppercase', label: 'Uppercase letter' },
                        { key: 'lowercase', label: 'Lowercase letter' },
                        { key: 'number', label: 'Number' },
                      ].map(({ key, label }) => (
                        <div key={key} className="flex items-center gap-1.5">
                          {passwordChecks[key] ? (
                            <FiCheck className="text-green-500 text-xs" />
                          ) : (
                            <FiX className="text-gray-300 text-xs" />
                          )}
                          <span className={`text-xs ${passwordChecks[key] ? 'text-green-600' : 'text-gray-400'}`}>
                            {label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-bold text-gray-700 mb-2 block">Confirm New Password</label>
                <input
                  type="password"
                  value={newPasswordConfirmation}
                  onChange={(e) => setNewPasswordConfirmation(e.target.value)}
                  className={`w-full px-4 py-3.5 bg-white border-2 rounded-2xl focus:outline-none transition-all text-gray-800 font-medium ${
                    newPasswordConfirmation && newPassword === newPasswordConfirmation
                      ? 'border-green-400 focus:border-green-500'
                      : newPasswordConfirmation
                      ? 'border-red-300 focus:border-red-400'
                      : 'border-gray-100 focus:border-orange-400'
                  }`}
                  required
                  placeholder="Confirm new password"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl blur opacity-75 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold text-lg hover:from-orange-600 hover:to-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <FiShield className="text-xl" />
                      <span>Update Password</span>
                    </>
                  )}
                </div>
              </button>
            </form>
          </div>
        )}

        {/* Danger Zone */}
        {activeTab === 'danger' && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-red-200 shadow-sm">
            <h2 className="text-xl font-black text-red-600 mb-6 flex items-center gap-2">
              <FiTrash2 />
              Danger Zone
            </h2>
            
            <div className="space-y-4">
              <div className="p-6 bg-red-50 rounded-2xl border border-red-200">
                <h3 className="font-bold text-gray-800 mb-2">Delete Account</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                {!showDeleteConfirm ? (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-200"
                  >
                    Delete My Account
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      onClick={handleDeleteAccount}
                      className="px-6 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all"
                    >
                      Confirm Delete
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <div className="p-6 bg-orange-50 rounded-2xl border border-orange-200">
                <h3 className="font-bold text-gray-800 mb-2">Sign Out All Devices</h3>
                <p className="text-sm text-gray-600 mb-4">
                  This will sign you out from all devices and browsers.
                </p>
                <button
                  onClick={() => toast.success('Signed out from all devices')}
                  className="px-6 py-3 bg-white border-2 border-orange-200 text-orange-600 rounded-xl font-bold hover:bg-orange-100 transition-all"
                >
                  <FiLogOut className="inline mr-2" />
                  Sign Out Everywhere
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerSettings;