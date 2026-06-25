import React, { useState, useEffect } from 'react';
import { FiSave, FiMail, FiPhone, FiMapPin, FiPercent, FiBell, FiAlertCircle, FiUser, FiUpload, FiCheck, FiX, FiShield, FiRefreshCw, FiSettings } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import { settings } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Settings = () => {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar_url || null);
  const [activeTab, setActiveTab] = useState('restaurant');

  const [formData, setFormData] = useState({
    restaurant_name: '',
    restaurant_address: '',
    restaurant_phone: '',
    restaurant_email: '',
    tax_rate: 10,
    stock_alert_threshold: 5,
    notification_emails: '',
  });

  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);

  const passwordChecks = {
    length: passwordData.new_password.length >= 8,
    uppercase: /[A-Z]/.test(passwordData.new_password),
    lowercase: /[a-z]/.test(passwordData.new_password),
    number: /[0-9]/.test(passwordData.new_password),
  };
  const passwordStrength = Object.values(passwordChecks).filter(Boolean).length;
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500'];
  const strengthTextColors = ['', 'text-red-500', 'text-orange-500', 'text-yellow-500', 'text-green-500'];

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await settings.getAll();
        const data = res.data;
        const flat = {};
        Object.values(data).forEach(group => {
          group.forEach(item => {
            flat[item.key] = item.value;
          });
        });
        setFormData({
          restaurant_name: flat.restaurant_name || '',
          restaurant_address: flat.restaurant_address || '',
          restaurant_phone: flat.restaurant_phone || '',
          restaurant_email: flat.restaurant_email || '',
          tax_rate: parseFloat(flat.tax_rate) || 10,
          stock_alert_threshold: parseInt(flat.stock_alert_threshold) || 5,
          notification_emails: flat.notification_emails || '',
        });
        setAvatarPreview(user?.avatar_url || null);
      } catch (error) {
        toast.error('Error loading settings');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, [user]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    const updates = [
      { key: 'restaurant_name', value: formData.restaurant_name },
      { key: 'restaurant_address', value: formData.restaurant_address },
      { key: 'restaurant_phone', value: formData.restaurant_phone },
      { key: 'restaurant_email', value: formData.restaurant_email },
      { key: 'tax_rate', value: formData.tax_rate.toString() },
      { key: 'stock_alert_threshold', value: formData.stock_alert_threshold.toString() },
      { key: 'notification_emails', value: formData.notification_emails },
    ];

    try {
      await Promise.all(updates.map(u => settings.update(u.key, { value: u.value })));
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordData.new_password !== passwordData.new_password_confirmation) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwordData.new_password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setChangingPassword(true);
    try {
      await api.post('/change-password', {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password,
        new_password_confirmation: passwordData.new_password_confirmation,
      });
      toast.success('Password changed successfully!');
      setPasswordData({
        current_password: '',
        new_password: '',
        new_password_confirmation: '',
      });
    } catch (error) {
      const msg = error.response?.data?.message || 'Error changing password';
      toast.error(msg);
    } finally {
      setChangingPassword(false);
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
    const fd = new FormData();
    fd.append('avatar', file);

    try {
      const res = await api.post('/user/avatar', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setAvatarPreview(res.data.avatar);
      if (setUser) {
        setUser(prev => ({ ...prev, avatar_url: res.data.avatar }));
      }
      toast.success('Avatar updated!');
    } catch (error) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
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

  return (
    <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto">
        <Header title="Settings" />
        <main className="p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            {/* Page Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg shadow-orange-200">
                  <FiSettings className="text-white text-xl" />
                </div>
                <div>
                  <h1 className="text-3xl font-black text-gray-800">Settings</h1>
                  <p className="text-gray-500 text-sm">Manage your restaurant preferences</p>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-2 mb-8 bg-white rounded-2xl p-1.5 border border-orange-100 shadow-sm">
              <button
                onClick={() => setActiveTab('restaurant')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'restaurant'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
                    : 'text-gray-500 hover:text-orange-600 hover:bg-orange-50'
                }`}
              >
                <span>🏪</span> Restaurant
              </button>
              <button
                onClick={() => setActiveTab('business')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'business'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
                    : 'text-gray-500 hover:text-orange-600 hover:bg-orange-50'
                }`}
              >
                <span>💼</span> Business
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'security'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
                    : 'text-gray-500 hover:text-orange-600 hover:bg-orange-50'
                }`}
              >
                <span>🔒</span> Security
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'profile'
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200'
                    : 'text-gray-500 hover:text-orange-600 hover:bg-orange-50'
                }`}
              >
                <span>👤</span> Profile
              </button>
            </div>

            {/* Restaurant Tab */}
            {activeTab === 'restaurant' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
                  <FiMapPin className="text-orange-500" />
                  Restaurant Information
                </h2>
                <form onSubmit={handleSaveSettings} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-bold text-gray-700 mb-2 block">Restaurant Name</label>
                      <input
                        type="text"
                        name="restaurant_name"
                        value={formData.restaurant_name}
                        onChange={handleChange}
                        className="w-full px-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                        placeholder="Marco Kesh"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-bold text-gray-700 mb-2 block">Email</label>
                      <div className="relative">
                        <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                        <input
                          type="email"
                          name="restaurant_email"
                          value={formData.restaurant_email}
                          onChange={handleChange}
                          className="w-full pl-12 pr-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                          placeholder="contact@marco-kesh.com"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-2 block">Address</label>
                    <div className="relative">
                      <FiMapPin className="absolute left-4 top-4 text-orange-400" />
                      <input
                        type="text"
                        name="restaurant_address"
                        value={formData.restaurant_address}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                        placeholder="123 Gourmet Street, Paris"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-2 block">Phone</label>
                    <div className="relative">
                      <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                      <input
                        type="text"
                        name="restaurant_phone"
                        value={formData.restaurant_phone}
                        onChange={handleChange}
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                        placeholder="+33 1 23 45 67 89"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 disabled:opacity-50 flex items-center gap-2"
                    >
                      {saving ? (
                        <>
                          <FiRefreshCw className="animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <FiSave className="text-lg" />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Business Tab */}
            {activeTab === 'business' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
                  <FiPercent className="text-orange-500" />
                  Business Settings
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-2 block">Tax Rate (%)</label>
                    <div className="relative">
                      <FiPercent className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                      <input
                        type="number"
                        name="tax_rate"
                        value={formData.tax_rate}
                        onChange={handleChange}
                        step="0.1"
                        min="0"
                        max="100"
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-2 block">Stock Alert Threshold</label>
                    <div className="relative">
                      <FiAlertCircle className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                      <input
                        type="number"
                        name="stock_alert_threshold"
                        value={formData.stock_alert_threshold}
                        onChange={handleChange}
                        min="0"
                        className="w-full pl-12 pr-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                      />
                    </div>
                  </div>
                </div>
                <div className="mb-5">
                  <label className="text-sm font-bold text-gray-700 mb-2 block">Notification Emails</label>
                  <div className="relative">
                    <FiBell className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                    <input
                      type="text"
                      name="notification_emails"
                      value={formData.notification_emails}
                      onChange={handleChange}
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                      placeholder="admin@marco-kesh.com, manager@marco-kesh.com"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-2 ml-1">Separate multiple emails with commas</p>
                </div>
                <div className="flex justify-end pt-4">
                  <button
                    onClick={handleSaveSettings}
                    disabled={saving}
                    className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 disabled:opacity-50 flex items-center gap-2"
                  >
                    {saving ? (
                      <>
                        <FiRefreshCw className="animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <FiSave className="text-lg" />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
                  <FiShield className="text-orange-500" />
                  Change Password
                </h2>
                <form onSubmit={handleChangePassword} className="space-y-5">
                  <div>
                    <label className="text-sm font-bold text-gray-700 mb-2 block">Current Password</label>
                    <input
                      type="password"
                      name="current_password"
                      value={passwordData.current_password}
                      onChange={handlePasswordChange}
                      className="w-full px-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                      required
                      placeholder="Enter current password"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="text-sm font-bold text-gray-700 mb-2 block">New Password</label>
                      <input
                        type="password"
                        name="new_password"
                        value={passwordData.new_password}
                        onChange={handlePasswordChange}
                        className="w-full px-4 py-3.5 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                        required
                        minLength="8"
                        placeholder="Min. 8 characters"
                      />
                      {passwordData.new_password.length > 0 && (
                        <div className="mt-3 space-y-2">
                          <div className="flex gap-1">
                            {[1, 2, 3, 4].map((level) => (
                              <div
                                key={level}
                                className={`h-1.5 flex-1 rounded-full transition-all ${
                                  level <= passwordStrength ? strengthColors[passwordStrength] : 'bg-gray-200'
                                }`}
                              ></div>
                            ))}
                          </div>
                          <p className={`text-xs font-bold ${strengthTextColors[passwordStrength]}`}>
                            {strengthLabels[passwordStrength]}
                          </p>
                          <div className="grid grid-cols-2 gap-1.5">
                            <div className="flex items-center gap-1.5">
                              {passwordChecks.length ? <FiCheck className="text-green-500 text-xs" /> : <FiX className="text-gray-300 text-xs" />}
                              <span className={`text-xs ${passwordChecks.length ? 'text-green-600' : 'text-gray-400'}`}>8+ characters</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {passwordChecks.uppercase ? <FiCheck className="text-green-500 text-xs" /> : <FiX className="text-gray-300 text-xs" />}
                              <span className={`text-xs ${passwordChecks.uppercase ? 'text-green-600' : 'text-gray-400'}`}>Uppercase letter</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {passwordChecks.lowercase ? <FiCheck className="text-green-500 text-xs" /> : <FiX className="text-gray-300 text-xs" />}
                              <span className={`text-xs ${passwordChecks.lowercase ? 'text-green-600' : 'text-gray-400'}`}>Lowercase letter</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {passwordChecks.number ? <FiCheck className="text-green-500 text-xs" /> : <FiX className="text-gray-300 text-xs" />}
                              <span className={`text-xs ${passwordChecks.number ? 'text-green-600' : 'text-gray-400'}`}>Number</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-bold text-gray-700 mb-2 block">Confirm Password</label>
                      <input
                        type="password"
                        name="new_password_confirmation"
                        value={passwordData.new_password_confirmation}
                        onChange={handlePasswordChange}
                        className={`w-full px-4 py-3.5 border-2 rounded-2xl focus:outline-none transition-all text-gray-800 font-medium ${
                          passwordData.new_password_confirmation && passwordData.new_password === passwordData.new_password_confirmation
                            ? 'border-green-400 focus:border-green-500'
                            : passwordData.new_password_confirmation
                            ? 'border-red-300 focus:border-red-400'
                            : 'border-orange-100 focus:border-orange-400'
                        }`}
                        required
                        placeholder="Repeat new password"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end pt-4">
                    <button
                      type="submit"
                      disabled={changingPassword}
                      className="px-8 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 disabled:opacity-50 flex items-center gap-2"
                    >
                      {changingPassword ? (
                        <>
                          <FiRefreshCw className="animate-spin" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <FiShield className="text-lg" />
                          Update Password
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-orange-100 shadow-sm">
                <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
                  <FiUser className="text-orange-500" />
                  Profile Photo
                </h2>
                <div className="flex flex-col sm:flex-row items-center gap-8 p-6 bg-orange-50/50 rounded-2xl">
                  <div className="relative group">
                    <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-orange-200 overflow-hidden">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        user?.name?.charAt(0)?.toUpperCase() || 'U'
                      )}
                    </div>
                    <label
                      htmlFor="avatar-upload"
                      className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-xl shadow-lg border-2 border-orange-200 flex items-center justify-center cursor-pointer hover:bg-orange-50 transition-all hover:scale-110"
                      title="Change photo"
                    >
                      <FiUpload className="text-orange-500" />
                    </label>
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    {uploading && (
                      <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                        <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      </div>
                    )}
                  </div>
                  <div className="text-center sm:text-left">
                    <p className="font-bold text-gray-800 text-lg mb-1">Profile Photo</p>
                    <p className="text-sm text-gray-500 mb-3">Click the upload button to change your photo</p>
                    <p className="text-xs text-gray-400">JPG, PNG or GIF • Max 2MB</p>
                    <label
                      htmlFor="avatar-upload"
                      className="mt-3 inline-flex items-center gap-2 px-5 py-2.5 bg-white border-2 border-orange-200 rounded-xl text-sm font-semibold text-orange-600 hover:bg-orange-50 transition-colors cursor-pointer"
                    >
                      <FiUpload className="text-sm" />
                      {avatarPreview ? 'Change Photo' : 'Upload Photo'}
                    </label>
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

export default Settings;