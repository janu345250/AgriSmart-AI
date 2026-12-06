import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Phone, Mail, MapPin, Heart, Shield } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-forest-950 text-gray-300 pt-16 pb-12 border-t border-forest-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          
          {/* Brand & Mission */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-forest-800 text-white flex items-center justify-center shadow-md">
                <Sprout className="w-6 h-6 text-gold" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white">
                AgriSmart<span className="text-leaf">AI</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Pioneering artificial intelligence and machine learning in agriculture to help farmers make data-driven, climate-resilient, and profitable farming decisions.
            </p>
            <div className="flex items-center gap-2 text-xs text-gold">
              <Shield className="w-4 h-4" />
              <span>ICAR & Agricultural Extension Standards Aligned</span>
            </div>
          </div>

          {/* Quick Platform Services */}
          <div>
            <h3 className="text-white text-sm font-bold uppercase tracking-wider mb-4 border-l-2 border-leaf pl-2">
              Advisory Modules
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/crop-recommendation" className="hover:text-leaf transition-colors">
                  {t('navCrops')}
                </Link>
              </li>
              <li>
                <Link to="/soil-analysis" className="hover:text-leaf transition-colors">
                  {t('navSoil')}
                </Link>
              </li>
              <li>
                <Link to="/fertilizer-advisory" className="hover:text-leaf transition-colors">
                  {t('navFertilizer')}
                </Link>
              </li>
              <li>
                <Link to="/disease-detection" className="hover:text-leaf transition-colors">
                  {t('navDisease')}
                </Link>
              </li>
              <li>
                <Link to="/weather" className="hover:text-leaf transition-colors">
                  {t('navWeather')}
                </Link>
              </li>
              <li>
                <Link to="/calendar" className="hover:text-leaf transition-colors">
                  {t('navCalendar')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Knowledge & Resources */}
          <div>
            <h3 className="text-white text-sm font-bold uppercase tracking-wider mb-4 border-l-2 border-leaf pl-2">
              Farmer Resources
            </h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/knowledge" className="hover:text-leaf transition-colors">
                  {t('navKnowledge')}
                </Link>
              </li>
              <li>
                <Link to="/chat" className="hover:text-leaf transition-colors">
                  {t('navChat')}
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-leaf transition-colors">
                  Farmer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-leaf transition-colors">
                  Free Farmer Registration
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-leaf transition-colors">
                  Portal Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Agricultural Emergency & Contact */}
          <div>
            <h3 className="text-white text-sm font-bold uppercase tracking-wider mb-4 border-l-2 border-leaf pl-2">
              Kisan Helpline & Support
            </h3>
            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-leaf shrink-0 mt-0.5" />
                <div>
                  <p className="text-white font-semibold">Toll-Free Kisan Call Centre</p>
                  <p className="text-gray-400">1800-180-1551 (6:00 AM - 10:00 PM)</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-leaf shrink-0" />
                <span className="text-gray-400">support@agrismart.ai</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-leaf shrink-0 mt-0.5" />
                <span className="text-gray-400">National Agricultural Technology Hub, Hyderabad & Guntur, India</span>
              </div>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="border-t border-forest-900 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} AgriSmart AI. Empowering sustainable Indian agriculture with Machine Learning.</p>
          <p className="text-[11px] text-gray-400 text-center md:text-right">
            Advisory estimates are for guidance. Always follow package of practices from your state Agricultural University.
          </p>
        </div>
      </div>
    </footer>
  );
}
