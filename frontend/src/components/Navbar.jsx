import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { 
  Sprout, 
  Menu, 
  X, 
  Globe, 
  User, 
  LogOut, 
  ShieldCheck, 
  CloudSun, 
  Activity, 
  Bot, 
  BookOpen, 
  Calendar, 
  Home, 
  ChevronDown 
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/dashboard', label: 'Dashboard', icon: Activity },
    { to: '/crop-recommendation', label: 'Crop Recommendation', icon: Sprout },
    { to: '/soil-analysis', label: 'Soil Analysis', icon: Activity },
    { to: '/weather', label: 'Weather', icon: CloudSun },
    { to: '/fertilizer-advisory', label: 'Fertilizer' },
    { to: '/irrigation', label: 'Irrigation' },
    { to: '/route-finder', label: 'A* Route Finder' },
    { to: '/market-prices', label: 'Market Prices' },
    { to: '/knowledge', label: 'Knowledge' },
    { to: '/history', label: 'History & Reports' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-forest-100 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center shadow-md group-hover:bg-forest-900 transition-colors">
              <Sprout className="w-6 h-6 text-gold" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-forest-900 group-hover:text-forest-800">
                AgriSmart<span className="text-leaf">AI</span>
              </span>
              <span className="hidden sm:block text-[10px] text-gray-500 font-medium tracking-wider uppercase">
                Smart Farming Advisory
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center space-x-1">
            {navLinks.slice(0, 7).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  isActive(item.to)
                    ? 'bg-forest-50 text-forest-800 font-bold border border-forest-200'
                    : 'text-gray-600 hover:text-forest-800 hover:bg-forest-50/50'
                }`}
              >
                {item.label}
              </Link>
            ))}

            {/* More Menu Dropdown for Extended Modules */}
            <div className="relative group">
              <button className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:text-forest-800 hover:bg-forest-50/50 flex items-center gap-1">
                More Advisory <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <div className="absolute top-full right-0 mt-1 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 hidden group-hover:block animate-in fade-in zoom-in-95 z-50">
                <Link to="/route-finder" className="block px-4 py-2 text-xs text-forest-900 font-bold hover:bg-forest-50">
                  🗺️ A* Smart Route Finder
                </Link>
                <Link to="/irrigation" className="block px-4 py-2 text-xs text-gray-700 hover:bg-forest-50 hover:text-forest-800 font-medium">
                  💧 Irrigation Management
                </Link>
                <Link to="/fertilizer-advisory" className="block px-4 py-2 text-xs text-gray-700 hover:bg-forest-50 hover:text-forest-800 font-medium">
                  🧪 Fertilizer Advisory
                </Link>
                <Link to="/market-prices" className="block px-4 py-2 text-xs text-gray-700 hover:bg-forest-50 hover:text-forest-800 font-medium">
                  📈 Mandi Market Prices
                </Link>
                <Link to="/knowledge" className="block px-4 py-2 text-xs text-gray-700 hover:bg-forest-50 hover:text-forest-800 font-medium">
                  📚 Knowledge Centre
                </Link>
                <Link to="/history" className="block px-4 py-2 text-xs text-gray-700 hover:bg-forest-50 hover:text-forest-800 font-medium">
                  📋 History and PDF Reports
                </Link>
                {isAuthenticated && (
                  <Link to="/profile" className="block px-4 py-2 text-xs text-gray-700 hover:bg-forest-50 hover:text-forest-800 font-medium">
                    👤 My Profile
                  </Link>
                )}
              </div>
            </div>
          </nav>

          {/* Right Action Controls: Language, Auth */}
          <div className="hidden lg:flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200 text-xs">
              <Globe className="w-3.5 h-3.5 ml-2 text-gray-500 mr-1" />
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 rounded-md font-medium transition-all ${
                  language === 'en' ? 'bg-white text-forest-900 shadow-sm font-bold' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setLanguage('te')}
                className={`px-2 py-1 rounded-md font-medium transition-all ${
                  language === 'te' ? 'bg-white text-forest-900 shadow-sm font-bold' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                తెలుగు
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-2 py-1 rounded-md font-medium transition-all ${
                  language === 'hi' ? 'bg-white text-forest-900 shadow-sm font-bold' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                हिंदी
              </button>
            </div>

            {/* Authentication Buttons */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-forest-50 border border-forest-200 text-forest-900 font-semibold text-xs hover:bg-forest-100 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-forest-800 text-white flex items-center justify-center text-[10px]">
                    {user?.full_name ? user.full_name[0].toUpperCase() : 'U'}
                  </div>
                  <span className="max-w-[120px] truncate">{user?.full_name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </button>

                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-xs font-bold text-gray-900 truncate">{user?.full_name}</p>
                      <p className="text-[11px] text-gray-500 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-leaf/20 text-forest-900">
                        {user?.role}
                      </span>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-gray-700 hover:bg-forest-50 hover:text-forest-900 font-medium"
                    >
                      {t('navDashboard')}
                    </Link>
                    <Link
                      to="/my-farm"
                      onClick={() => setUserDropdownOpen(false)}
                      className="block px-4 py-2 text-xs text-gray-700 hover:bg-forest-50 hover:text-forest-900 font-medium"
                    >
                      {t('navMyFarm')}
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-1 px-4 py-2 text-xs text-purple-700 hover:bg-purple-50 font-bold"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {t('navAdmin')}
                      </Link>
                    )}

                    <div className="border-t border-gray-100 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full text-left flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 font-semibold"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        {t('navLogout')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-forest-800 hover:bg-forest-50 transition-colors"
                >
                  {t('navLogin')}
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-forest-800 text-white hover:bg-forest-900 shadow-sm transition-all"
                >
                  {t('navRegister')}
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 xl:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:text-forest-900 hover:bg-gray-100"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-3">
          {/* Language Selector Mobile */}
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <span className="text-xs text-gray-500 font-medium">Select Language:</span>
            <div className="flex gap-1">
              <button
                onClick={() => setLanguage('en')}
                className={`px-2 py-1 text-xs rounded ${language === 'en' ? 'bg-forest-800 text-white font-bold' : 'bg-gray-100 text-gray-700'}`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('te')}
                className={`px-2 py-1 text-xs rounded ${language === 'te' ? 'bg-forest-800 text-white font-bold' : 'bg-gray-100 text-gray-700'}`}
              >
                తెలుగు
              </button>
              <button
                onClick={() => setLanguage('hi')}
                className={`px-2 py-1 text-xs rounded ${language === 'hi' ? 'bg-forest-800 text-white font-bold' : 'bg-gray-100 text-gray-700'}`}
              >
                हिंदी
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold ${
                  isActive(item.to) ? 'bg-forest-100 text-forest-900 font-bold' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {isAuthenticated && (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-bold text-forest-800 bg-forest-50"
                >
                  {t('navDashboard')}
                </Link>
                <Link
                  to="/my-farm"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  {t('navMyFarm')}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2 rounded-lg text-xs font-bold text-purple-700 bg-purple-50"
                  >
                    {t('navAdmin')}
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="pt-3 border-t border-gray-100">
            {isAuthenticated ? (
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-800">{user?.full_name}</span>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg text-xs bg-red-50 text-red-600 font-bold"
                >
                  {t('navLogout')}
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg text-xs font-bold text-forest-900 border border-forest-300"
                >
                  {t('navLogin')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg text-xs font-bold bg-forest-800 text-white"
                >
                  {t('navRegister')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
