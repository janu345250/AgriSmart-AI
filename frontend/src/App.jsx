import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';

// Components
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import FarmerDashboardPage from './pages/FarmerDashboardPage';
import CropRecommendationPage from './pages/CropRecommendationPage';
import SoilAnalysisPage from './pages/SoilAnalysisPage';
import WeatherAdvisoryPage from './pages/WeatherAdvisoryPage';
import FertilizerAdvisoryPage from './pages/FertilizerAdvisoryPage';
import IrrigationManagementPage from './pages/IrrigationManagementPage';
import SmartRouteFinderPage from './pages/SmartRouteFinderPage';
import MarketPricePage from './pages/MarketPricePage';
import KnowledgeCenterPage from './pages/KnowledgeCenterPage';
import FarmerProfilePage from './pages/FarmerProfilePage';
import HistoryReportsPage from './pages/HistoryReportsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import CropDiseaseDetectionPage from './pages/CropDiseaseDetectionPage';
import AIAssistantPage from './pages/AIAssistantPage';
import MyFarmPage from './pages/MyFarmPage';
import FarmingCalendarPage from './pages/FarmingCalendarPage';

import { Menu } from 'lucide-react';

function AppLayout({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Show sidebar when authenticated or when viewing internal advisory modules
  const isPublicLanding = location.pathname === '/' || location.pathname === '/login' || location.pathname === '/register';
  const showSidebar = isAuthenticated || !isPublicLanding;

  return (
    <div className="min-h-screen flex flex-col bg-cream/40 text-charcoal selection:bg-leaf selection:text-white">
      {/* Top Navbar */}
      <Navbar onToggleSidebar={() => setSidebarOpen(prev => !prev)} />

      {/* Main Container with Sidebar support */}
      <div className="flex-1 flex w-full">
        {showSidebar && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}

        <main className="flex-1 min-w-0 transition-all duration-200">
          {/* Mobile Sidebar Toggle Button for authenticated or internal pages */}
          {showSidebar && (
            <div className="lg:hidden p-3 bg-white/80 border-b border-gray-100 flex items-center justify-between sticky top-16 z-30 backdrop-blur-sm">
              <button
                onClick={() => setSidebarOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-forest-800 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Menu className="w-4 h-4" />
                <span>Agricultural Menu</span>
              </button>
              <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider">
                AgriSmart Advisory Suite
              </span>
            </div>
          )}

          <div className="w-full">
            {children}
          </div>
        </main>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Router>
          <AppLayout>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/knowledge" element={<KnowledgeCenterPage />} />
              <Route path="/weather" element={<WeatherAdvisoryPage />} />
              <Route path="/crop-recommendation" element={<CropRecommendationPage />} />
              <Route path="/soil-analysis" element={<SoilAnalysisPage />} />
              <Route path="/fertilizer-advisory" element={<FertilizerAdvisoryPage />} />
              <Route path="/irrigation" element={<IrrigationManagementPage />} />
              <Route path="/route-finder" element={<SmartRouteFinderPage />} />
              <Route path="/market-prices" element={<MarketPricePage />} />
              <Route path="/disease-detection" element={<CropDiseaseDetectionPage />} />
              <Route path="/chat" element={<AIAssistantPage />} />

              {/* Protected Farmer Routes */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <FarmerDashboardPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/my-farm" 
                element={
                  <ProtectedRoute>
                    <MyFarmPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/calendar" 
                element={
                  <ProtectedRoute>
                    <FarmingCalendarPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/profile" 
                element={
                  <ProtectedRoute>
                    <FarmerProfilePage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/history" 
                element={
                  <ProtectedRoute>
                    <HistoryReportsPage />
                  </ProtectedRoute>
                } 
              />

              {/* Admin Dashboard (RBAC Protected) */}
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute requireAdmin={true}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                } 
              />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppLayout>
        </Router>
      </AuthProvider>
    </LanguageProvider>
  );
}
