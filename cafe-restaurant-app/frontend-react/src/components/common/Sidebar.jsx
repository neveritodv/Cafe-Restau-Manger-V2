import React from 'react';
import { NavLink, useLocation, Link } from 'react-router-dom';
import { 
  FiHome, FiCoffee, FiShoppingCart, FiPackage, FiBarChart2, 
  FiSettings, FiBell, FiUser, FiTrendingUp, FiGrid 
} from 'react-icons/fi';

const Sidebar = () => {
  const location = useLocation();
  
  const menuItems = [
    { path: '/admin', icon: FiHome, label: 'Dashboard' },
    { path: '/admin/menu', icon: FiCoffee, label: 'Menu' },
    { path: '/admin/orders', icon: FiShoppingCart, label: 'Orders' },
    { path: '/admin/stock', icon: FiPackage, label: 'Stock' },
    { path: '/admin/reports', icon: FiBarChart2, label: 'Reports' },
  ];

  const bottomItems = [
    { path: '/admin/notifications', icon: FiBell, label: 'Notifications' },
    { path: '/admin/settings', icon: FiSettings, label: 'Settings' },
    { path: '/admin/profile', icon: FiUser, label: 'Profile' },
  ];

  const isActivePath = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="h-screen w-64 bg-gradient-to-b from-gray-900 via-gray-900 to-gray-800 text-white flex flex-col shadow-2xl fixed left-0 top-0 border-r border-orange-500/20">
      {/* Brand */}
      <div className="p-5 border-b border-orange-500/20">
        <Link to="/admin" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-orange-500/30 group-hover:shadow-orange-500/50 transition-all">
            MK
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight">
              MARCO <span className="text-orange-500">KESH</span>
            </h1>
            <p className="text-xs text-gray-400 -mt-0.5">Admin Panel</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="px-4 mb-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
          Main Menu
        </p>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = isActivePath(item.path);
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive
                  ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-white border border-orange-500/30 shadow-lg'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                isActive 
                  ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/30' 
                  : 'bg-gray-800 text-gray-400 group-hover:bg-gray-700 group-hover:text-orange-400'
              }`}>
                <Icon className="text-lg" />
              </div>
              <span className={`font-medium ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-500 shadow-lg shadow-orange-500/50"></div>
              )}
            </NavLink>
          );
        })}

        {/* Bottom Items */}
        <div className="pt-4 mt-4 border-t border-orange-500/10">
          <p className="px-4 mb-2 text-xs font-bold text-gray-500 uppercase tracking-wider">
            Account
          </p>
          {bottomItems.map((item) => {
            const Icon = item.icon;
            const isActive = isActivePath(item.path);
            
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-white border border-orange-500/30 shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                  isActive 
                    ? 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/30' 
                    : 'bg-gray-800 text-gray-400 group-hover:bg-gray-700 group-hover:text-orange-400'
                }`}>
                  <Icon className="text-lg" />
                </div>
                <span className={`font-medium ${isActive ? 'font-bold' : ''}`}>{item.label}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-orange-500 shadow-lg shadow-orange-500/50"></div>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-orange-500/20">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white text-xs font-bold shadow-lg">
            MK
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-gray-300 truncate">Marco Kesh</p>
            <p className="text-xs text-gray-500">v1.0.0</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;