import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { 
  Sprout, 
  Activity, 
  ScanLine, 
  Calendar, 
  CloudSun, 
  ArrowRight, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  TrendingUp,
  FileText,
  MapPin
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function FarmerDashboardPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [weather, setWeather] = useState(null);
  const [cropHistory, setCropHistory] = useState([]);
  const [soilHistory, setSoilHistory] = useState([]);
  const [diseaseHistory, setDiseaseHistory] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [wData, cData, sData, dData, tData, fData] = await Promise.all([
          api.getCurrentWeather(user?.district || 'Guntur').catch(() => null),
          api.getCropHistory().catch(() => ({ history: [] })),
          api.getSoilHistory().catch(() => ({ history: [] })),
          api.getDiseaseHistory().catch(() => ({ history: [] })),
          api.getTasks().catch(() => ({ tasks: [] })),
          api.getFarms().catch(() => ({ farms: [] }))
        ]);

        if (wData) setWeather(wData);
        setCropHistory(cData.history || []);
        setSoilHistory(sData.history || []);
        setDiseaseHistory(dData.history || []);
        setTasks(tData.tasks || []);
        setFarms(fData.farms || []);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  // Chart data: Latest soil nutrient values
  const latestSoil = soilHistory[0];
  const soilChartData = latestSoil ? [
    { name: 'Nitrogen (N)', value: latestSoil.nitrogen, standard: 350, unit: 'kg/ha' },
    { name: 'Phosphorus (P)', value: latestSoil.phosphorus, standard: 45, unit: 'kg/ha' },
    { name: 'Potassium (K)', value: latestSoil.potassium, standard: 200, unit: 'kg/ha' }
  ] : [
    { name: 'Nitrogen (N)', value: 85, standard: 350, unit: 'kg/ha' },
    { name: 'Phosphorus (P)', value: 48, standard: 45, unit: 'kg/ha' },
    { name: 'Potassium (K)', value: 42, standard: 200, unit: 'kg/ha' }
  ];

  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const latestCropRec = cropHistory[0];
  const primaryFarm = farms[0] || {
    farm_name: `${user?.full_name}'s Farmland`,
    farm_area: user?.farm_size || 5.0,
    area_unit: 'Acres',
    location: `${user?.district || 'Guntur'}, ${user?.state || 'AP'}`
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Welcome & Farmer Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-forest-900 to-forest-800 text-white shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-gold uppercase tracking-wider">
            {t('dashOverview')}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {t('dashWelcome')}, {user?.full_name}!
          </h1>
          <p className="text-xs text-forest-200 flex items-center gap-1.5 pt-1">
            <MapPin className="w-3.5 h-3.5 text-leaf" />
            <span>{primaryFarm.farm_name} ({primaryFarm.farm_area} {primaryFarm.area_unit}) • {primaryFarm.location}</span>
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/crop-recommendation"
            className="px-4 py-2 rounded-xl bg-leaf text-forest-950 font-bold text-xs hover:bg-leaf-light transition-all shadow-sm flex items-center gap-1.5"
          >
            <Sprout className="w-4 h-4" />
            <span>New Crop Test</span>
          </Link>
          <Link
            to="/disease-detection"
            className="px-4 py-2 rounded-xl bg-forest-700 hover:bg-forest-600 text-white font-bold text-xs transition-colors flex items-center gap-1.5 border border-forest-600"
          >
            <ScanLine className="w-4 h-4 text-leaf" />
            <span>Scan Leaf</span>
          </Link>
        </div>
      </div>

      {/* 2. Project Advisory Services - 8 Specialized Dashboard Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-extrabold text-forest-950 flex items-center gap-2">
            <Sprout className="w-5 h-5 text-forest-800" />
            <span>AgriSmart Intelligent Advisory Suite</span>
          </h2>
          <span className="text-xs text-gray-500 font-medium">8 Integrated Decision Modules</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Crop Recommendation */}
          <Link
            to="/crop-recommendation"
            className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-forest-200 transition-all group flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-forest-100 text-forest-800 flex items-center justify-center group-hover:bg-forest-800 group-hover:text-white transition-colors">
                <Sprout className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-gray-400 group-hover:text-forest-800">01</span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-forest-950 group-hover:text-forest-800 transition-colors">
                1. Crop Recommendation
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                Evaluate NPK, pH, rainfall & climate suitability scores for 22+ crops.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-forest-800 pt-1">
              <span>Find Crops</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 2: Soil Analysis */}
          <Link
            to="/soil-analysis"
            className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-emerald-200 transition-all group flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:bg-emerald-800 group-hover:text-white transition-colors">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-gray-400 group-hover:text-emerald-800">02</span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-forest-950 group-hover:text-emerald-800 transition-colors">
                2. Soil Analysis
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                Macronutrient status, pH health indicator & downloadable ICAR Soil Health Card.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-emerald-800 pt-1">
              <span>Test Soil</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 3: Weather Forecast */}
          <Link
            to="/weather"
            className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-amber-200 transition-all group flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center group-hover:bg-amber-600 group-hover:text-white transition-colors">
                <CloudSun className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-gray-400 group-hover:text-amber-600">03</span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-forest-950 group-hover:text-amber-800 transition-colors">
                3. Weather Forecast
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                Hyperlocal temperatures, precipitation radar, humidity & wind spray windows.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-amber-800 pt-1">
              <span>Live Weather</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 4: Fertilizer Advisory */}
          <Link
            to="/fertilizer-advisory"
            className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center group-hover:bg-blue-700 group-hover:text-white transition-colors">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-gray-400 group-hover:text-blue-700">04</span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-forest-950 group-hover:text-blue-800 transition-colors">
                4. Fertilizer Advisory
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                Balanced NPK split dosages, basal application & organic alternatives.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-blue-800 pt-1">
              <span>Calculate Doses</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 5: Irrigation Management */}
          <Link
            to="/irrigation"
            className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-teal-200 transition-all group flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-teal-100 text-teal-800 flex items-center justify-center group-hover:bg-teal-700 group-hover:text-white transition-colors">
                <Activity className="w-5 h-5 text-teal-700 group-hover:text-white" />
              </div>
              <span className="text-[10px] font-bold text-gray-400 group-hover:text-teal-700">05</span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-forest-950 group-hover:text-teal-800 transition-colors">
                5. Irrigation Management
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                Hydrology requirements, soil drainage factors & water-saving drip guidance.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-teal-800 pt-1">
              <span>Manage Water</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 6: Smart Route Finder using A* */}
          <Link
            to="/route-finder"
            className="p-5 rounded-3xl bg-gradient-to-tr from-forest-900 to-forest-800 text-white shadow-md hover:shadow-xl transition-all group flex flex-col justify-between space-y-3 relative overflow-hidden"
          >
            <div className="flex items-start justify-between relative z-10">
              <div className="w-11 h-11 rounded-2xl bg-gold/20 text-gold flex items-center justify-center border border-gold/30">
                <MapPin className="w-5 h-5" />
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] font-black bg-gold text-forest-950 uppercase">
                A* AI
              </span>
            </div>
            <div className="relative z-10">
              <h3 className="font-bold text-sm text-white group-hover:text-gold transition-colors">
                6. Smart Route Finder (A*)
              </h3>
              <p className="text-[11px] text-forest-200 mt-0.5 line-clamp-2">
                Python A* search algorithm: optimal road paths to fertilizer shops & APMC markets.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-gold pt-1 relative z-10">
              <span>Execute A* Path</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 7: Farming Tips & Knowledge */}
          <Link
            to="/knowledge"
            className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-purple-200 transition-all group flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center group-hover:bg-purple-700 group-hover:text-white transition-colors">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-gray-400 group-hover:text-purple-700">07</span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-forest-950 group-hover:text-purple-800 transition-colors">
                7. Farming Tips & Guides
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                Seasonal cultivation handbooks, organic methods & pest management library.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-purple-800 pt-1">
              <span>Read Guides</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* Card 8: Market Price Information */}
          <Link
            to="/market-prices"
            className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-rose-200 transition-all group flex flex-col justify-between space-y-3"
          >
            <div className="flex items-start justify-between">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center group-hover:bg-rose-700 group-hover:text-white transition-colors">
                <TrendingUp className="w-5 h-5 text-rose-700 group-hover:text-white" />
              </div>
              <span className="text-[10px] font-bold text-gray-400 group-hover:text-rose-700">08</span>
            </div>
            <div>
              <h3 className="font-bold text-sm text-forest-950 group-hover:text-rose-800 transition-colors">
                8. Market Prices (APMC)
              </h3>
              <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-2">
                Min, max & modal wholesale prices across state agricultural produce mandis.
              </p>
            </div>
            <div className="flex items-center text-xs font-bold text-rose-800 pt-1">
              <span>Check Prices</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

        </div>
      </div>

      {/* 3. Live Weather & Advisory Widget */}
      {weather && (
        <div className="p-6 rounded-3xl bg-white border border-forest-100 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-gray-100 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <CloudSun className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-gray-900">{t('dashWeatherWidget')} — {weather.location}</h2>
                <p className="text-[11px] text-gray-500">Live Satellite Feed • Updated {weather.last_updated}</p>
              </div>
            </div>
            <Link to="/weather" className="text-xs font-bold text-forest-800 hover:underline flex items-center gap-1">
              7-Day Forecast <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
            <div className="p-3.5 rounded-xl bg-cream-dark/50">
              <span className="text-[10px] text-gray-500 font-semibold uppercase">Temperature</span>
              <p className="text-xl font-black text-gray-900 mt-0.5">{weather.temperature}°C</p>
              <span className="text-[10px] text-gray-600">{weather.condition}</span>
            </div>
            <div className="p-3.5 rounded-xl bg-cream-dark/50">
              <span className="text-[10px] text-gray-500 font-semibold uppercase">Relative Humidity</span>
              <p className="text-xl font-black text-gray-900 mt-0.5">{weather.humidity}%</p>
              <span className="text-[10px] text-gray-600">Moisture Saturation</span>
            </div>
            <div className="p-3.5 rounded-xl bg-cream-dark/50">
              <span className="text-[10px] text-gray-500 font-semibold uppercase">Wind Velocity</span>
              <p className="text-xl font-black text-gray-900 mt-0.5">{weather.wind_speed} km/h</p>
              <span className="text-[10px] text-gray-600">Direction: {weather.wind_direction}°</span>
            </div>
            <div className="p-3.5 rounded-xl bg-cream-dark/50">
              <span className="text-[10px] text-gray-500 font-semibold uppercase">Spray Safety</span>
              <p className="text-xl font-black text-forest-800 mt-0.5">
                {weather.wind_speed > 15 ? 'Drift Alert' : 'Safe Window'}
              </p>
              <span className="text-[10px] text-gray-600">Morning 7-10 AM</span>
            </div>
          </div>

          {/* Weather Farming Advisories Alert */}
          {weather.advisories && weather.advisories.length > 0 && (
            <div className="mt-4 p-3.5 rounded-xl bg-forest-50 border border-forest-200/80 text-xs text-forest-900 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-leaf-dark shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">{weather.advisories[0].title}: </span>
                <span>{weather.advisories[0].text}</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Analytics & Nutrients Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Soil Nutrients Chart */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-gray-900">{t('dashSoilHealth')}</h2>
              <p className="text-xs text-gray-500">Available Soil Nutrients (kg/ha) vs ICAR Benchmarks</p>
            </div>
            <Link to="/soil-analysis" className="text-xs font-bold text-forest-800 hover:underline">
              Full Soil Report
            </Link>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={soilChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4B5563' }} />
                <YAxis tick={{ fontSize: 11, fill: '#4B5563' }} />
                <Tooltip 
                  formatter={(val) => [`${val} kg/ha`, 'Measured Level']}
                  contentStyle={{ backgroundColor: '#166534', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                />
                <Bar dataKey="value" fill="#166534" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 text-center text-xs">
            <div className="p-2 rounded-lg bg-gray-50">
              <span className="text-[10px] text-gray-500">Soil pH</span>
              <p className="font-bold text-gray-900">{latestSoil ? latestSoil.soil_ph : '6.8'} pH</p>
            </div>
            <div className="p-2 rounded-lg bg-gray-50">
              <span className="text-[10px] text-gray-500">Health Rating</span>
              <p className="font-bold text-leaf-dark">Good / Balanced</p>
            </div>
            <div className="p-2 rounded-lg bg-gray-50">
              <span className="text-[10px] text-gray-500">Liming / Gypsum</span>
              <p className="font-bold text-gray-900">Not Required</p>
            </div>
          </div>
        </div>

        {/* Latest AI Recommendation Card */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">{t('dashRecentRecs')}</h2>
              <span className="px-2 py-0.5 rounded-full bg-forest-100 text-forest-800 text-[10px] font-bold">
                Model {latestCropRec?.model_version || 'v1.0-rf'}
              </span>
            </div>

            {latestCropRec && latestCropRec.recommended_crops && latestCropRec.recommended_crops.length > 0 ? (
              <div className="space-y-3">
                {latestCropRec.recommended_crops.slice(0, 3).map((crop, idx) => (
                  <div key={idx} className="p-3.5 rounded-2xl bg-cream-dark/50 border border-forest-100/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">#{idx + 1} Best Choice</span>
                      <h4 className="text-sm font-extrabold text-forest-900">{crop.name}</h4>
                      <p className="text-[11px] text-gray-500">{crop.season} • {crop.water_requirement}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-black px-2 py-1 rounded-lg bg-leaf/20 text-forest-900">
                        {crop.suitability_score || `${crop.confidence}%`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center space-y-3">
                <Sprout className="w-10 h-10 text-gray-300 mx-auto" />
                <p className="text-xs text-gray-500">No crop recommendations run yet.</p>
                <Link
                  to="/crop-recommendation"
                  className="inline-block px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-bold"
                >
                  Run First Crop Recommendation
                </Link>
              </div>
            )}
          </div>

          {latestCropRec && (
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <Link to={`/my-farm`} className="text-xs font-bold text-forest-800 hover:underline">
                View Past History
              </Link>
              <button
                onClick={() => api.downloadCropPDF(latestCropRec.id)}
                className="text-xs font-bold text-forest-800 hover:text-forest-900 flex items-center gap-1"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Download Report</span>
              </button>
            </div>
          )}
        </div>

      </div>

      {/* 5. Calendar Tasks & Seasonal Advisories */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Upcoming Tasks */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">{t('dashUpcomingTasks')}</h2>
            <Link to="/calendar" className="text-xs font-bold text-forest-800 hover:underline flex items-center gap-1">
              Open Calendar <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5">
            {pendingTasks.slice(0, 4).map((task) => (
              <div key={task.id} className="p-3.5 rounded-xl border border-gray-100 hover:border-gray-200 flex items-center justify-between transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                    task.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {task.task_category ? task.task_category[0].toUpperCase() : 'G'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">{task.title}</h4>
                    <p className="text-[11px] text-gray-500">Crop: {task.crop || 'General'} • Due: {task.due_date}</p>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-gray-500 px-2 py-0.5 rounded bg-gray-50">
                  {task.status}
                </span>
              </div>
            ))}

            {pendingTasks.length === 0 && (
              <p className="text-xs text-gray-500 py-4 text-center">No pending tasks for today. You're up to date!</p>
            )}
          </div>
        </div>

        {/* Seasonal Advisory Tips */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-forest-900 text-white shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-gold">
            <TrendingUp className="w-5 h-5" />
            <h2 className="text-base font-bold text-white">{t('dashSeasonalTips')}</h2>
          </div>

          <p className="text-xs text-forest-200 leading-relaxed">
            "During current transition weather, maintain shallow water levels (2-3 cm) in paddy fields to facilitate vigorous tillering. 
            Avoid broadcast urea application in high winds to prevent leaf scorching."
          </p>

          <div className="p-3.5 rounded-xl bg-forest-800/80 border border-forest-700 space-y-1">
            <span className="text-[10px] text-gold uppercase font-bold tracking-wider">Weekly Scouting Reminder</span>
            <p className="text-xs text-forest-100">Scout lower canopy leaves of tomato and chillies for circular early blight lesions.</p>
          </div>

          <div className="pt-2">
            <Link
              to="/knowledge"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-leaf hover:text-leaf-light"
            >
              <span>Explore Knowledge Articles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
}
