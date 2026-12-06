import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { 
  CloudSun, 
  Search, 
  Wind, 
  Droplets, 
  Compass, 
  AlertTriangle, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  MapPin,
  ShieldAlert
} from 'lucide-react';

export default function WeatherAdvisoryPage() {
  const { t } = useLanguage();

  const [locationQuery, setLocationQuery] = useState('Guntur');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeather = async (loc) => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getCurrentWeather(loc);
      setWeatherData(data);
    } catch (err) {
      setError(err.message || 'Could not retrieve meteorological station data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather('Guntur');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (locationQuery.trim()) {
      fetchWeather(locationQuery.trim());
    }
  };

  const quickCities = ['Guntur', 'Warangal', 'Kurnool', 'Nashik', 'Ludhiana', 'Karnal', 'Pune', 'Coimbatore'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
          <CloudSun className="w-3.5 h-3.5 text-amber-600" />
          <span>Hyperlocal Open-Meteo Satellite Integration</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-950">
          {t('weatherTitle')}
        </h1>
        <p className="text-sm text-gray-600">
          {t('weatherSubtitle')}
        </p>
      </div>

      {/* Location Search Bar */}
      <div className="max-w-2xl mx-auto space-y-3">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1">
            <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={locationQuery}
              onChange={(e) => setLocationQuery(e.target.value)}
              placeholder={t('searchLocationPlaceholder')}
              className="w-full pl-10 pr-4 py-3 rounded-2xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? t('loading') : t('btnSearch')}</span>
          </button>
        </form>

        {/* Quick Location Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
          <span className="text-[11px] text-gray-400 font-semibold mr-1">Popular Agricultural Hubs:</span>
          {quickCities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => {
                setLocationQuery(city);
                fetchWeather(city);
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-forest-50 hover:text-forest-800 text-[11px] font-medium transition-colors"
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="max-w-2xl mx-auto p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {weatherData && (
        <div className="space-y-8 animate-in fade-in duration-300">
          
          {/* Current Conditions Card */}
          <div className="p-8 rounded-3xl bg-gradient-to-r from-forest-900 to-forest-800 text-white shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-forest-700/60 pb-6">
              <div>
                <span className="text-xs font-bold text-gold uppercase tracking-wider">
                  {t('currentConditions')}
                </span>
                <h2 className="text-3xl font-black mt-1">{weatherData.location}</h2>
                <p className="text-xs text-forest-200 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Telemetry Recorded: {weatherData.last_updated}</span>
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-gold">
                  <CloudSun className="w-10 h-10" />
                </div>
                <div>
                  <span className="text-4xl sm:text-5xl font-black tracking-tight">{weatherData.temperature}°C</span>
                  <p className="text-xs text-forest-200 font-semibold">{weatherData.condition}</p>
                </div>
              </div>
            </div>

            {/* Key Atmospheric Gauges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-forest-800/80 border border-forest-700/60">
                <span className="text-[10px] text-forest-300 font-bold uppercase">{t('humidityLevel')}</span>
                <p className="text-2xl font-black text-white mt-0.5">{weatherData.humidity}%</p>
                <span className="text-[10px] text-leaf">Atmospheric Saturation</span>
              </div>
              <div className="p-4 rounded-2xl bg-forest-800/80 border border-forest-700/60">
                <span className="text-[10px] text-forest-300 font-bold uppercase">{t('windSpeed')}</span>
                <p className="text-2xl font-black text-white mt-0.5">{weatherData.wind_speed} km/h</p>
                <span className="text-[10px] text-forest-200">Azimuth: {weatherData.wind_direction}°</span>
              </div>
              <div className="p-4 rounded-2xl bg-forest-800/80 border border-forest-700/60">
                <span className="text-[10px] text-forest-300 font-bold uppercase">Irrigation Status</span>
                <p className="text-2xl font-black text-white mt-0.5">Active</p>
                <span className="text-[10px] text-forest-200">Normal Infiltration</span>
              </div>
              <div className="p-4 rounded-2xl bg-forest-800/80 border border-forest-700/60">
                <span className="text-[10px] text-forest-300 font-bold uppercase">Spray Safety</span>
                <p className="text-2xl font-black text-gold mt-0.5">
                  {weatherData.wind_speed > 16 ? 'High Drift' : 'Safe Window'}
                </p>
                <span className="text-[10px] text-forest-200">Wind Below 16 km/h</span>
              </div>
            </div>
          </div>

          {/* Actionable Farming Weather Advisories */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-forest-950 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-forest-800" />
              <span>{t('farmingActionAlerts')}</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {weatherData.advisories && weatherData.advisories.map((adv, idx) => (
                <div 
                  key={idx}
                  className={`p-4 rounded-2xl border flex items-start gap-3 ${
                    adv.severity === 'danger' 
                      ? 'bg-red-50/70 border-red-200 text-red-950' 
                      : adv.severity === 'warning'
                      ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                      : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                  }`}
                >
                  <div className="mt-0.5">
                    {adv.severity === 'danger' ? (
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                    ) : adv.severity === 'warning' ? (
                      <AlertTriangle className="w-5 h-5 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    )}
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider block">{adv.title}</span>
                    <p className="text-xs mt-1 leading-relaxed opacity-90">{adv.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Agricultural Forecast Cards */}
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-gray-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-forest-800" />
              <span>{t('forecast7Day')}</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              {weatherData.forecast && weatherData.forecast.map((day, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm text-center space-y-2">
                  <span className="text-xs font-bold text-forest-900 block">{day.day}</span>
                  <span className="text-[10px] text-gray-400 block">{day.date}</span>
                  <div className="w-10 h-10 rounded-xl bg-forest-50 text-forest-800 flex items-center justify-center mx-auto my-1">
                    <CloudSun className="w-5 h-5 text-amber-500" />
                  </div>
                  <div className="text-xs font-bold text-gray-900">
                    <span>{day.max_temp}°</span>
                    <span className="text-gray-400 font-normal"> / {day.min_temp}°</span>
                  </div>
                  <div className="text-[10px] text-gray-500">
                    <span>Rain: {day.rainfall_mm} mm</span>
                  </div>
                  <span className="text-[10px] text-forest-800 font-semibold block truncate">
                    {day.condition}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
