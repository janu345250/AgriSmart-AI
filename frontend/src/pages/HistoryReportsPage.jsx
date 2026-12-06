import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  FileText, 
  Download, 
  Sprout, 
  Activity, 
  Droplets, 
  Navigation, 
  Trash2, 
  Clock, 
  Layers, 
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function HistoryReportsPage() {
  const [activeTab, setActiveTab] = useState('crops'); // crops, soil, routes, irrigation
  const [loading, setLoading] = useState(true);

  const [cropHistory, setCropHistory] = useState([]);
  const [soilHistory, setSoilHistory] = useState([]);
  const [routeHistory, setRouteHistory] = useState([]);
  const [irrigationHistory, setIrrigationHistory] = useState([]);
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchAllHistory = async () => {
    setLoading(true);
    try {
      const [cRes, sRes, rRes, iRes] = await Promise.all([
        api.getCropHistory().catch(() => ({ history: [] })),
        api.getSoilHistory().catch(() => ({ history: [] })),
        api.getRouteHistory().catch(() => ({ history: [] })),
        api.getIrrigationHistory().catch(() => ({ records: [] }))
      ]);

      setCropHistory(cRes.history || []);
      setSoilHistory(sRes.history || []);
      setRouteHistory(rRes.history || []);
      setIrrigationHistory(iRes.records || []);
    } catch (err) {
      console.error("Error fetching history records:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllHistory();
  }, []);

  const handleDownloadCropPDF = async (id) => {
    setDownloadingId(id);
    try {
      await api.downloadCropPDF(id);
    } catch (err) {
      alert("Failed to download Crop PDF advisory.");
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDownloadSoilPDF = async (id) => {
    setDownloadingId(id);
    try {
      await api.downloadSoilPDF(id);
    } catch (err) {
      alert("Failed to download Soil PDF report.");
    } finally {
      setDownloadingId(null);
    }
  };

  const tabs = [
    { id: 'crops', label: 'Crop Recommendations', count: cropHistory.length, icon: Sprout },
    { id: 'soil', label: 'Soil Health Cards', count: soilHistory.length, icon: Activity },
    { id: 'routes', label: 'A* Route Searches', count: routeHistory.length, icon: Navigation },
    { id: 'irrigation', label: 'Irrigation Logs', count: irrigationHistory.length, icon: Droplets }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-700/80 text-gold-light text-xs font-bold">
            <FileText className="w-3.5 h-3.5" />
            <span>Digital Farm Records & PDF Export</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Farm Diagnostic History & Reports</h1>
          <p className="text-sm text-forest-100/80 max-w-2xl">
            Access your archived agronomic evaluations, generated PDF Soil Health Cards, crop suitability reports, and A* route planning queries.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl px-5 py-3 text-center">
          <p className="text-[11px] text-gray-300 font-medium">Archived Records</p>
          <p className="text-2xl font-black text-gold">
            {cropHistory.length + soilHistory.length + routeHistory.length + irrigationHistory.length}
          </p>
        </div>
      </div>

      {/* 2. Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all ${
                isActive
                  ? 'bg-forest-800 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-forest-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                isActive ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700'
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Tab Contents */}
      {loading ? (
        <div className="p-16 text-center space-y-3 bg-white rounded-3xl border border-gray-100">
          <div className="w-8 h-8 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-gray-500 font-semibold">Retrieving your farm records...</p>
        </div>
      ) : (
        <div>
          
          {/* TAB 1: CROP RECOMMENDATIONS */}
          {activeTab === 'crops' && (
            <div className="space-y-4">
              {cropHistory.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {cropHistory.map((rec) => (
                    <div key={rec.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Recommended Crop</span>
                          <h3 className="text-xl font-extrabold text-forest-950 mt-0.5">{rec.recommended_crop}</h3>
                          <p className="text-xs text-leaf-dark font-bold">Confidence: {rec.confidence_score ? (rec.confidence_score * 100).toFixed(1) : 92}%</p>
                        </div>
                        <span className="p-2.5 rounded-2xl bg-forest-50 text-forest-800">
                          <Sprout className="w-5 h-5" />
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 text-xs space-y-1">
                        <p className="text-gray-600"><strong>Soil Inputs:</strong> N: {rec.nitrogen} | P: {rec.phosphorus} | K: {rec.potassium} | pH: {rec.soil_ph}</p>
                        <p className="text-gray-600"><strong>Climate:</strong> Temp: {rec.temperature}°C | Rain: {rec.rainfall}mm</p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                        <span className="text-[11px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {rec.created_at ? new Date(rec.created_at).toLocaleDateString() : 'Recent'}
                        </span>
                        <button
                          onClick={() => handleDownloadCropPDF(rec.id)}
                          disabled={downloadingId === rec.id}
                          className="px-3 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{downloadingId === rec.id ? 'Generating...' : 'PDF Report'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center space-y-2 border border-gray-100">
                  <p className="text-sm font-bold text-gray-800">No crop recommendations on record yet.</p>
                  <p className="text-xs text-gray-500">Run the Crop Recommendation module to evaluate your soil nutrient profile.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SOIL REPORTS */}
          {activeTab === 'soil' && (
            <div className="space-y-4">
              {soilHistory.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {soilHistory.map((s) => (
                    <div key={s.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Soil Health Status</span>
                          <h3 className="text-xl font-extrabold text-forest-950 mt-0.5">
                            {s.analysis_result?.overall_status || 'Analyzed Sample'}
                          </h3>
                          <p className="text-xs text-gray-500">pH: {s.soil_ph} • Score: {s.analysis_result?.overall_health_score || 85}/100</p>
                        </div>
                        <span className="p-2.5 rounded-2xl bg-emerald-50 text-emerald-800">
                          <Activity className="w-5 h-5" />
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2 rounded-xl bg-gray-50">
                          <p className="text-[10px] text-gray-400 font-bold">N</p>
                          <p className="text-xs font-bold text-gray-800">{s.nitrogen} kg</p>
                        </div>
                        <div className="p-2 rounded-xl bg-gray-50">
                          <p className="text-[10px] text-gray-400 font-bold">P</p>
                          <p className="text-xs font-bold text-gray-800">{s.phosphorus} kg</p>
                        </div>
                        <div className="p-2 rounded-xl bg-gray-50">
                          <p className="text-[10px] text-gray-400 font-bold">K</p>
                          <p className="text-xs font-bold text-gray-800">{s.potassium} kg</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                        <span className="text-[11px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {s.created_at ? new Date(s.created_at).toLocaleDateString() : 'Recent'}
                        </span>
                        <button
                          onClick={() => handleDownloadSoilPDF(s.id)}
                          disabled={downloadingId === s.id}
                          className="px-3 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{downloadingId === s.id ? 'Generating...' : 'Soil Card PDF'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center space-y-2 border border-gray-100">
                  <p className="text-sm font-bold text-gray-800">No soil reports recorded yet.</p>
                  <p className="text-xs text-gray-500">Submit test values in the Soil Analysis module to generate your Soil Health Card.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: A* ROUTE SEARCHES */}
          {activeTab === 'routes' && (
            <div className="space-y-4">
              {routeHistory.length > 0 ? (
                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="divide-y divide-gray-100">
                    {routeHistory.map((r) => (
                      <div key={r.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-forest-50/30 transition-colors">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-forest-100 text-forest-800 font-bold text-[10px]">
                              {r.facility_type}
                            </span>
                            <span className="text-[10px] text-gray-400">Optimization: {r.optimization_mode}</span>
                          </div>
                          <p className="text-sm font-extrabold text-forest-950">
                            {r.start_location} <span className="text-gray-400 font-normal">→</span> {r.destination_location}
                          </p>
                          <p className="text-[11px] text-gray-500">
                            Explored {r.explored_nodes_count} network nodes via A* priority queue
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-base font-black text-forest-900">{r.total_distance_km} km</p>
                          <p className="text-xs text-gray-500 font-medium">{r.total_time_mins} mins</p>
                          <p className="text-[10px] text-gray-400 mt-0.5">
                            {r.created_at ? new Date(r.created_at).toLocaleDateString() : 'Recent'}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center space-y-2 border border-gray-100">
                  <p className="text-sm font-bold text-gray-800">No A* routes recorded yet.</p>
                  <p className="text-xs text-gray-500">Use the A* Smart Agriculture Route Finder to compute optimal paths to nearby depots.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: IRRIGATION LOGS */}
          {activeTab === 'irrigation' && (
            <div className="space-y-4">
              {irrigationHistory.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {irrigationHistory.map((i) => (
                    <div key={i.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Field Irrigation Plan</span>
                          <h3 className="text-lg font-extrabold text-forest-950 mt-0.5">{i.crop_name}</h3>
                          <p className="text-xs text-teal-700 font-bold">{i.soil_type} • {i.land_area_acres} Acres</p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-xl text-[10px] font-bold ${
                          i.irrigation_need === 'Critical Need' ? 'bg-red-100 text-red-800' : 'bg-teal-100 text-teal-800'
                        }`}>
                          {i.irrigation_need}
                        </span>
                      </div>

                      <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 text-xs space-y-1">
                        <p className="font-semibold text-gray-800">Volume: {i.water_volume_liters.toLocaleString()} Liters</p>
                        <p className="text-[11px] text-gray-500">{i.suggested_frequency}</p>
                      </div>

                      <p className="text-[10px] text-gray-400 text-right">
                        {i.created_at ? new Date(i.created_at).toLocaleDateString() : 'Recent'}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center space-y-2 border border-gray-100">
                  <p className="text-sm font-bold text-gray-800">No irrigation logs found.</p>
                  <p className="text-xs text-gray-500">Calculate water requirements in the Irrigation Management page to record schedules.</p>
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
