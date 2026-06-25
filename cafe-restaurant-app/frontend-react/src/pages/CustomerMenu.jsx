import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiLogIn, FiUser, FiLogOut, FiChevronDown, FiSettings, FiBell, FiX, FiMinus, FiPlus, FiSearch, FiClock, FiStar, FiFilter } from 'react-icons/fi';
import { products } from '../api/endpoints';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CustomerMenu = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);

  // Order options
  const [orderType, setOrderType] = useState('dine_in');
  const [tableNumber, setTableNumber] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);

  // Login popup state
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  const isLoggedIn = !!user;

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    products.getAll({ active: true })
      .then(res => {
        const data = res.data?.data || res.data || [];
        setItems(data);
        const cats = [...new Set(data.map(p => p.category?.name).filter(Boolean))];
        setCategories(cats);
        setLoading(false);
      })
      .catch(() => {
        toast.error('Error loading menu');
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('customer_notifications');
    if (saved) {
      try { setNotifications(JSON.parse(saved)); } catch {}
    }
  }, []);

  useEffect(() => {
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  const markAsRead = (id) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
      localStorage.setItem('customer_notifications', JSON.stringify(updated));
      return updated;
    });
  };

  const markAllAsRead = () => {
    if (notifications.length === 0) {
      toast.error('No notifications');
      return;
    }
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      localStorage.setItem('customer_notifications', JSON.stringify(updated));
      return updated;
    });
    toast.success('All notifications marked as read');
  };

  const clearAllNotifications = () => {
    if (notifications.length === 0) {
      toast.error('No notifications to clear');
      return;
    }
    setNotifications([]);
    localStorage.removeItem('customer_notifications');
    toast.success('All notifications cleared');
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const addToCart = (product) => {
    if (!isLoggedIn) {
      setShowLoginPopup(true);
      return;
    }
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
    toast.success(`${product.name} added to cart ✨`);
  };

  const handleCartClick = () => {
    if (!isLoggedIn) {
      setShowLoginPopup(true);
      return;
    }
    setShowCart(true);
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, delta) => {
    setCart(cart.map(item =>
      item.id === productId
        ? { ...item, quantity: Math.max(1, item.quantity + delta) }
        : item
    ));
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const submitOrder = async () => {
    if (!isLoggedIn) {
      setShowLoginPopup(true);
      return;
    }
    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    if (orderType === 'dine_in' && !tableNumber) {
      toast.error('Please enter your table number');
      return;
    }

    const orderData = {
      type: orderType,
      payment_method: 'cash',
      items: cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
      })),
      notes: orderType === 'dine_in' ? `Table ${tableNumber}` : orderType === 'takeaway' ? 'Takeaway' : 'Delivery',
    };

    try {
      const res = await api.post('/guest/order', orderData);
      toast.success(`Order #${res.data.order_number} placed successfully! 🎉`);
      
      setLastOrder({
        order_number: res.data.order_number,
        items: cart.map(item => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
        })),
        total: getTotal(),
        type: orderType,
        table: tableNumber,
      });
      
      setShowCart(false);
      setShowConfirmation(true);
      setCart([]);
      setTableNumber('');
    } catch (error) {
      const msg = error.response?.data?.message || 'Error placing order';
      toast.error(msg);
    }
  };

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const filteredItems = items
    .filter(item => selectedCategory ? item.category?.name === selectedCategory : true)
    .filter(item => searchTerm ? item.name.toLowerCase().includes(searchTerm.toLowerCase()) || (item.description || '').toLowerCase().includes(searchTerm.toLowerCase()) : true);

  const redirectParam = encodeURIComponent(window.location.pathname);

  const getInitials = (name) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const formatTime = (iso) => {
    if (!iso) return '';
    const diff = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const getOrderTypeLabel = (type) => {
    const labels = {
      dine_in: 'Dine In',
      takeaway: 'Takeaway',
      delivery: 'Delivery'
    };
    return labels[type] || type;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
        <div className="text-center">
          <div className="w-16 h-16 relative mx-auto">
            <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin"></div>
            <span className="absolute inset-0 flex items-center justify-center text-2xl">🍽️</span>
          </div>
          <p className="mt-4 text-orange-700 font-medium">Loading Marco Kesh menu...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-xl shadow-sm sticky top-0 z-20 border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-orange-200 group-hover:shadow-orange-300 transition-all">
              MK
            </div>
            <div>
              <h1 className="text-xl font-black text-gray-800 tracking-tight">MARCO <span className="text-orange-500">KESH</span></h1>
              <p className="text-xs text-gray-400 -mt-1">Premium Dining</p>
            </div>
          </Link>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {!isLoggedIn ? (
              <Link 
                to={`/login?redirect=${redirectParam}`} 
                className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl text-sm font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 hover:shadow-orange-300"
              >
                Sign In
              </Link>
            ) : (
              <div className="flex items-center gap-1">
                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2.5 text-gray-500 hover:text-orange-500 transition-colors rounded-xl hover:bg-orange-50"
                  >
                    <FiBell className="text-xl" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-lg">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-orange-100 overflow-hidden z-50">
                      <div className="flex items-center justify-between px-5 py-4 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50">
                        <span className="font-bold text-gray-800">Notifications</span>
                        <div className="flex gap-2">
                          {notifications.length > 0 && (
                            <>
                              <button onClick={(e) => { e.stopPropagation(); markAllAsRead(); }} className="text-xs text-orange-600 hover:text-orange-700 font-medium">
                                Read All
                              </button>
                              <button onClick={(e) => { e.stopPropagation(); clearAllNotifications(); }} className="text-xs text-red-500 hover:text-red-600 font-medium">
                                Clear
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center text-gray-400 text-sm">No notifications yet</div>
                        ) : (
                          notifications.map(n => (
                            <div
                              key={n.id}
                              className={`px-5 py-3 border-b border-orange-50 hover:bg-orange-50/50 transition-colors cursor-pointer ${!n.read ? 'bg-orange-50/70 border-l-2 border-l-orange-500' : ''}`}
                              onClick={() => markAsRead(n.id)}
                            >
                              <p className="text-sm text-gray-700 font-medium">{n.message}</p>
                              <span className="text-xs text-gray-400 mt-1 block">{formatTime(n.time)}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Cart Button */}
                <button
                  onClick={handleCartClick}
                  className="relative p-2.5 text-gray-500 hover:text-orange-500 transition-colors rounded-xl hover:bg-orange-50"
                >
                  <FiShoppingCart className="text-xl" />
                  {cart.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-lg">
                      {cart.length}
                    </span>
                  )}
                </button>

                {/* User Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button 
                    onClick={() => setDropdownOpen(!dropdownOpen)} 
                    className="flex items-center gap-2 focus:outline-none hover:bg-orange-50 rounded-xl px-2 py-1.5 transition-colors ml-1"
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-orange-200 overflow-hidden">
                      {user?.avatar_url ? (
                        <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        getInitials(user?.name)
                      )}
                    </div>
                    <span className="hidden sm:block text-sm font-semibold text-gray-700">{user?.name}</span>
                    <FiChevronDown className={`text-gray-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-2xl border border-orange-100 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50">
                        <p className="font-bold text-gray-800 truncate">{user?.name}</p>
                        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                      </div>
                      <div className="py-1">
                        <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors" onClick={() => setDropdownOpen(false)}>
                          <FiUser className="text-orange-400" /> My Profile
                        </Link>
                        <Link to="/customer/settings" className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-50 transition-colors" onClick={() => setDropdownOpen(false)}>
                          <FiSettings className="text-orange-400" /> Settings
                        </Link>
                        <hr className="my-1 border-orange-100" />
                        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors w-full text-left">
                          <FiLogOut /> Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h2 className="text-4xl md:text-5xl font-black mb-3 tracking-tight">Our Menu</h2>
            <p className="text-orange-100 text-lg">Discover chef-crafted dishes made with passion</p>
          </div>
          
          {/* Search Bar */}
          <div className="max-w-md mx-auto mt-6 relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-300 text-lg" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search dishes..."
              className="w-full pl-12 pr-4 py-3 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl focus:outline-none focus:bg-white/30 focus:border-white/50 transition-all text-white placeholder-orange-200 font-medium"
            />
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Category Filters */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          <button 
            onClick={() => setSelectedCategory('')} 
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              selectedCategory === '' 
                ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200' 
                : 'bg-white text-gray-600 hover:bg-orange-50 hover:text-orange-600 border border-orange-100 shadow-sm'
            }`}
          >
            All Dishes
          </button>
          {categories.map(cat => (
            <button 
              key={cat} 
              onClick={() => setSelectedCategory(cat)} 
              className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                selectedCategory === cat 
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200' 
                  : 'bg-white text-gray-600 hover:bg-orange-50 hover:text-orange-600 border border-orange-100 shadow-sm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map(product => {
            const imageUrl = product.image_url || product.image ? `http://localhost:8000/storage/${product.image}` : null;
            return (
              <div 
                key={product.id} 
                className="group bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden hover:shadow-xl hover:shadow-orange-100/50 transition-all duration-300 flex flex-col h-full hover:-translate-y-1"
              >
                {/* Image */}
                <div className="relative overflow-hidden bg-gradient-to-br from-orange-100 to-amber-100">
                  {imageUrl ? (
                    <img 
                      src={imageUrl} 
                      alt={product.name} 
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                  ) : (
                    <div className="w-full h-48 flex items-center justify-center">
                      <span className="text-6xl">🍽️</span>
                    </div>
                  )}
                  {/* Popular Badge */}
                  {product.popular && (
                    <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg flex items-center gap-1">
                      <FiStar className="text-xs" /> Popular
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-bold text-gray-800 text-lg mb-1 group-hover:text-orange-600 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-sm text-gray-500 line-clamp-2 flex-1 mb-4">
                    {product.description || 'A delicious dish crafted by our chefs'}
                  </p>
                  
                  {/* Price & Add Button */}
                  <div className="flex items-center justify-between pt-4 border-t border-orange-50">
                    <div>
                      <span className="text-2xl font-black text-orange-600">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(product.price)}
                      </span>
                    </div>
                    <button
                      onClick={() => addToCart(product)}
                      className="px-4 py-2.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl text-sm font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 hover:shadow-orange-300 active:scale-95"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-16">
            <span className="text-6xl block mb-4">🔍</span>
            <p className="text-gray-400 text-lg font-medium">No dishes found</p>
            <p className="text-gray-300 text-sm">Try adjusting your search or filters</p>
          </div>
        )}
      </main>

      {/* Login Popup Modal */}
      {showLoginPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 transform transition-all animate-slideUp border border-orange-100">
            <div className="text-center">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center mx-auto mb-5">
                <FiLogIn className="text-3xl text-orange-600" />
              </div>
              <h3 className="text-2xl font-black text-gray-800 mb-2">Sign In Required</h3>
              <p className="text-gray-500 text-sm mb-6">
                Please sign in to add items to your cart and place orders.
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  to={`/login?redirect=${redirectParam}`}
                  className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200"
                >
                  Sign In
                </Link>
                <button
                  onClick={() => setShowLoginPopup(false)}
                  className="w-full py-3 border-2 border-orange-100 rounded-xl hover:bg-orange-50 transition text-gray-600 font-medium"
                >
                  Continue Browsing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {showCart && isLoggedIn && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto border border-orange-100">
            {/* Cart Header */}
            <div className="p-6 border-b border-orange-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm z-10 rounded-t-3xl">
              <div>
                <h2 className="text-xl font-black text-gray-800">Your Cart</h2>
                <p className="text-sm text-gray-400">{cart.length} item{cart.length !== 1 ? 's' : ''}</p>
              </div>
              <button onClick={() => setShowCart(false)} className="p-2 hover:bg-orange-50 rounded-xl transition-colors">
                <FiX className="text-xl text-gray-400" />
              </button>
            </div>

            <div className="p-6">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <span className="text-6xl block mb-4">🛒</span>
                  <p className="text-gray-400 font-medium">Your cart is empty</p>
                  <p className="text-gray-300 text-sm">Add some delicious items!</p>
                </div>
              ) : (
                <>
                  {/* Order Type Selection */}
                  <div className="mb-6 space-y-3">
                    <label className="text-sm font-bold text-gray-700">Order Type</label>
                    <div className="flex gap-2 bg-orange-50 p-1 rounded-xl">
                      {['dine_in', 'takeaway', 'delivery'].map(type => (
                        <button
                          key={type}
                          onClick={() => setOrderType(type)}
                          className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
                            orderType === type 
                              ? 'bg-white text-orange-600 shadow-md' 
                              : 'text-gray-500 hover:text-orange-600'
                          }`}
                        >
                          {type === 'dine_in' ? '🍽️ Dine In' : type === 'takeaway' ? '🛍️ Takeaway' : '🛵 Delivery'}
                        </button>
                      ))}
                    </div>

                    {orderType === 'dine_in' && (
                      <div>
                        <label className="text-sm font-bold text-gray-700 block mb-1">Table Number</label>
                        <input
                          type="number"
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          placeholder="Enter table number"
                          className="w-full px-4 py-3 border-2 border-orange-100 rounded-xl focus:outline-none focus:border-orange-400 transition-colors font-medium"
                        />
                      </div>
                    )}
                  </div>

                  {/* Cart Items */}
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {cart.map(item => {
                      const imageUrl = item.image_url || item.image ? `http://localhost:8000/storage/${item.image}` : null;
                      return (
                        <div key={item.id} className="flex items-center gap-4 p-3 bg-orange-50/50 rounded-2xl">
                          {imageUrl ? (
                            <img src={imageUrl} alt={item.name} className="w-16 h-16 object-cover rounded-xl" />
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-200 to-amber-200 flex items-center justify-center text-2xl">
                              🍽️
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-gray-800 truncate">{item.name}</h4>
                            <p className="text-sm text-orange-600 font-semibold">
                              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(item.price)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 bg-white rounded-xl p-1 shadow-sm">
                            <button 
                              onClick={() => updateQuantity(item.id, -1)} 
                              className="p-1.5 rounded-lg hover:bg-orange-50 transition-colors text-gray-500"
                            >
                              <FiMinus className="text-sm" />
                            </button>
                            <span className="w-8 text-center font-bold text-gray-800">{item.quantity}</span>
                            <button 
                              onClick={() => updateQuantity(item.id, 1)} 
                              className="p-1.5 rounded-lg hover:bg-orange-50 transition-colors text-orange-500"
                            >
                              <FiPlus className="text-sm" />
                            </button>
                          </div>
                          <button 
                            onClick={() => removeFromCart(item.id)} 
                            className="text-red-400 hover:text-red-600 transition-colors p-1"
                          >
                            <FiX />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Total & Submit */}
                  <div className="mt-6 pt-6 border-t-2 border-orange-100">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-lg font-bold text-gray-800">Total</span>
                      <span className="text-2xl font-black text-orange-600">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(getTotal())}
                      </span>
                    </div>
                    <button 
                      onClick={submitOrder} 
                      className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold text-lg hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 hover:shadow-orange-300 active:scale-[0.98]"
                    >
                      Place Order {orderType === 'dine_in' && tableNumber ? `• Table ${tableNumber}` : ''}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Confirmation Modal */}
      {showConfirmation && lastOrder && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 transform transition-all animate-slideUp border border-orange-100">
            <div className="text-center mb-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">✅</span>
              </div>
              <h3 className="text-2xl font-black text-gray-800">Order Confirmed!</h3>
              <p className="text-gray-500">Your order has been placed successfully</p>
            </div>

            <div className="bg-orange-50/50 rounded-2xl p-5 space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Order #</span>
                <span className="font-bold text-gray-800">#{lastOrder.order_number}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Type</span>
                <span className="font-bold text-orange-600">{getOrderTypeLabel(lastOrder.type)}</span>
              </div>
              {lastOrder.table && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Table</span>
                  <span className="font-bold text-gray-800">{lastOrder.table}</span>
                </div>
              )}
              <div className="border-t-2 border-orange-100 pt-3 mt-3">
                {lastOrder.items.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm py-1">
                    <span className="text-gray-600">{item.name} × {item.quantity}</span>
                    <span className="font-semibold">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(item.total)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t-2 border-orange-100 pt-3 mt-3 flex justify-between font-black text-lg">
                <span>Total</span>
                <span className="text-orange-600">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(lastOrder.total)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setShowConfirmation(false);
                setLastOrder(null);
              }}
              className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200"
            >
              Continue Ordering
            </button>
          </div>
        </div>
      )}

      <style>{`
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-in-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default CustomerMenu;