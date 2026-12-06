import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Sprout, 
  Activity, 
  CloudSun, 
  Package, 
  Droplets, 
  Navigation, 
  TrendingUp, 
  BookOpen, 
  FileText, 
  User, 
  LogOut,
  ShieldCheck,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    if (onClose) onClose();
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/crop-recommendation', label: 'Crop Recommendation', icon: Sprout },
    { to: '/soil-analysis', label: 'Soil Analysis', icon: Activity },
    { to: '/weather', label: 'Weather Forecast', icon: CloudSun },
    { to: '/fertilizer-advisory', label: 'Fertilizer Advisory', icon: Package },
    { to: '/irrigation', label: 'Irrigation Management', icon: Droplets },
    { to: '/route-finder', label: 'A* Smart Route Finder', icon: Navigation, badge: 'A* AI' },
    { to: '/market-prices', label: 'Market Prices', icon: TrendingUp },
    { to: '/knowledge', label: 'Knowledge Centre', icon: BookOpen },
    { to: '/history', label: 'History and Reports', icon: FileText },
    { to: '/profile', label: 'My Profile', icon: User },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs"
        />
      )}

      {/* Sidebar Aside */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-64 bg-forest-950 text-white flex flex-col border-r border-forest-900 shadow-2xl transition-transform duration-300 ease-in-out
        lg:static lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-forest-900/80 bg-forest-950">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-forest-800 text-gold flex items-center justify-center shadow-md">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white">
                AgriSmart<span className="text-leaf">AI</span>
              </span>
              <span className="block text-[9px] text-forest-200 font-semibold tracking-wider uppercase">
                Smart Farming, Better Future
              </span>
            </div>
          </NavLink>
        </div>

        {/* User Mini Profile Banner */}
        <div className="px-5 py-3.5 bg-forest-900/60 border-b border-forest-900/60 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-forest-800 text-gold flex items-center justify-center font-bold text-xs shrink-0 border border-gold/30">
            {user?.full_name ? user.full_name[0].toUpperCase() : 'F'}
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-white truncate">{user?.full_name || 'Farmer Account'}</p>
            <p className="text-[10px] text-forest-200 truncate">{user?.district || 'Registered Farmer'}</p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group
                  ${isActive 
                    ? 'bg-forest-800 text-white font-bold shadow-md shadow-forest-900/50' 
                    : 'text-forest-100 hover:text-white hover:bg-forest-900/50'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 text-forest-200 group-hover:text-gold transition-colors" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-gold text-forest-950 uppercase">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}

          {/* Admin Dashboard Link (if admin) */}
          {isAdmin && (
            <NavLink
              to="/admin"
              onClick={onClose}
              className={({ isActive }) => `
                flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all mt-3
                ${isActive 
                  ? 'bg-purple-900 text-white font-bold shadow-md' 
                  : 'text-purple-200 hover:text-white hover:bg-purple-950'
                }
              `}
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-purple-300" />
                <span>Admin Dashboard</span>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-500/30 text-purple-200">
                ADMIN
              </span>
            </NavLink>
          )}
        </nav>

        {/* Sidebar Footer: Logout */}
        <div className="p-3 border-t border-forest-900 bg-forest-950">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-red-300 hover:text-red-100 hover:bg-red-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>

      </aside>
    </>
  );
}
