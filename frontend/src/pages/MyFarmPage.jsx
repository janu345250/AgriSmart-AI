import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Tractor, 
  Sprout, 
  Activity, 
  ScanLine, 
  Bookmark, 
  FileText, 
  Trash2, 
  Edit3, 
  Plus, 
  MapPin, 
  CheckCircle,
  Calendar,
  Layers
} from 'lucide-react';

export default function MyFarmPage() {
  const { t } = useLanguage();
  const { user, updateUserProfile } = useAuth();

  const [farms, setFarms] = useState([]);
  const [cropRecs, setCropRecs] = useState([]);
  const [soilReports, setSoilReports] = useState([]);
  const [diseaseScans, setDiseaseScans] = useState([]);
  const [savedArticles, setSavedArticles] = useState([]);
  const [activeTab, setActiveTab] = useState('crops');
  const [loading, setLoading] = useState(true);

  // Edit Farm Modal
  const [showEditFarm, setShowEditFarm] = useState(false);
  const [farmForm, setFarmForm] = useState({
    farm_name: '',
    farm_area: '',
    area_unit: 'Acres',
    soil_type: 'Black Cotton Soil',
    location: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [fRes, cRes, sRes, dRes, aRes] = await Promise.all([
        api.getFarms().catch(() => ({ farms: [] })),
        api.getCropHistory().catch(() => ({ history: [] })),
        api.getSoilHistory().catch(() => ({ history: [] })),
        api.getDiseaseHistory().catch(() => ({ history: [] })),
        api.getSavedArticles().catch(() => ({ saved_articles: [] }))
      ]);

      setFarms(fRes.farms || []);
      if (fRes.farms && fRes.farms.length > 0) {
        setFarmForm({
          farm_name: fRes.farms[0].farm_name,
          farm_area: fRes.farms[0].farm_area,
          area_unit: fRes.farms[0].area_unit || 'Acres',
          soil_type: fRes.farms[0].soil_type || 'Loamy',
          location: fRes.farms[0].location || ''
        });
      } else {
        setFarmForm({
          farm_name: `${user?.full_name}'s Farm`,
          farm_area: user?.farm_size || 5.0,
          area_unit: 'Acres',
          soil_type: 'Loamy',
          location: `${user?.district || ''}, ${user?.state || ''}`
        });
      }

      setCropRecs(cRes.history || []);
      setSoilReports(sRes.history || []);
      setDiseaseScans(dRes.history || []);
      setSavedArticles(aRes.saved_articles || []);
    } catch (err) {
      console.error("My farm fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveFarm = async (e) => {
    e.preventDefault();
    try {
      if (farms.length > 0) {
        await api.updateFarm(farms[0].id, farmForm);
      } else {
        await api.createFarm(farmForm);
      }
      setShowEditFarm(false);
      fetchData();
    } catch (err) {
      alert(err.message || 'Error saving farm details');
    }
  };

  const currentFarm = farms[0] || farmForm;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Farm Overview Card */}
      <div className="p-8 rounded-3xl bg-forest-900 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-14 h-14 rounded-2xl bg-leaf/20 text-gold flex items-center justify-center shadow-md shrink-0">
            <Tractor className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-gold uppercase tracking-wider">Registered Farmland</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-forest-800 text-leaf font-bold">Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">{currentFarm.farm_name || `${user?.full_name}'s Farm`}</h1>
            <p className="text-xs text-forest-200 flex items-center gap-1.5 pt-1">
              <MapPin className="w-3.5 h-3.5 text-leaf" />
              <span>{currentFarm.location || `${user?.district || 'Guntur'}, ${user?.state || 'AP'}`}</span>
              <span>•</span>
              <span>{currentFarm.farm_area} {currentFarm.area_unit}</span>
              <span>•</span>
              <span>{currentFarm.soil_type}</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowEditFarm(true)}
          className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-bold border border-forest-600 transition-colors flex items-center gap-1.5 shrink-0"
        >
          <Edit3 className="w-3.5 h-3.5 text-leaf" />
          <span>{t('btnEditFarm')}</span>
        </button>
      </div>

      {/* Historical Records Tabs */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 border-b border-gray-200 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('crops')}
            className={`px-4 py-2 text-xs font-bold whitespace-nowrap transition-all border-b-2 ${
              activeTab === 'crops'
                ? 'border-forest-800 text-forest-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            {t('tabCropRecs')} ({cropRecs.length})
          </button>
          <button
            onClick={() => setActiveTab('soil')}
            className={`px-4 py-2 text-xs font-bold whitespace-nowrap transition-all border-b-2 ${
              activeTab === 'soil'
                ? 'border-forest-800 text-forest-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            {t('tabSoilReports')} ({soilReports.length})
          </button>
          <button
            onClick={() => setActiveTab('disease')}
            className={`px-4 py-2 text-xs font-bold whitespace-nowrap transition-all border-b-2 ${
              activeTab === 'disease'
                ? 'border-forest-800 text-forest-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            {t('tabDiseaseScans')} ({diseaseScans.length})
          </button>
          <button
            onClick={() => setActiveTab('saved')}
            className={`px-4 py-2 text-xs font-bold whitespace-nowrap transition-all border-b-2 ${
              activeTab === 'saved'
                ? 'border-forest-800 text-forest-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            {t('tabSavedArticles')} ({savedArticles.length})
          </button>
        </div>

        {/* Tab 1: Crop Recommendations History */}
        {activeTab === 'crops' && (
          <div className="space-y-4">
            {cropRecs.length > 0 ? (
              cropRecs.map((rec) => (
                <div key={rec.id} className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase">Report ID: #CROP-{String(rec.id).padStart(4, '0')}</span>
                      <h4 className="text-sm font-bold text-gray-900">Crop Evaluation Record</h4>
                      <p className="text-[11px] text-gray-500">
                        Date: {new Date(rec.created_at).toLocaleDateString()} • Model {rec.model_version}
                      </p>
                    </div>
                    <button
                      onClick={() => api.downloadCropPDF(rec.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs font-bold flex items-center gap-1.5 border border-forest-200 self-start sm:self-center transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-forest-800" />
                      <span>Download PDF</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-cream-dark/50 p-3 rounded-xl">
                    <div><span className="text-gray-400 text-[10px] block">N-P-K:</span> <span className="font-bold">{rec.nitrogen}-{rec.phosphorus}-{rec.potassium}</span></div>
                    <div><span className="text-gray-400 text-[10px] block">pH Level:</span> <span className="font-bold">{rec.soil_ph}</span></div>
                    <div><span className="text-gray-400 text-[10px] block">Temp / Hum:</span> <span className="font-bold">{rec.temperature}°C / {rec.humidity}%</span></div>
                    <div><span className="text-gray-400 text-[10px] block">Rainfall:</span> <span className="font-bold">{rec.rainfall} mm</span></div>
                  </div>

                  <div>
                    <span className="text-xs font-bold text-gray-700 block mb-2">Recommended Crops:</span>
                    <div className="flex flex-wrap gap-2">
                      {rec.recommended_crops && rec.recommended_crops.map((c, idx) => (
                        <div key={idx} className="px-3 py-1.5 rounded-xl bg-forest-50 border border-forest-200 text-xs flex items-center gap-2">
                          <span className="font-bold text-forest-900">{c.name}</span>
                          <span className="text-[10px] font-black text-leaf-dark bg-white px-1.5 py-0.5 rounded">
                            {c.suitability_score || `${c.confidence}%`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-12 text-center text-xs text-gray-500">No crop recommendations on record.</p>
            )}
          </div>
        )}

        {/* Tab 2: Soil Reports History */}
        {activeTab === 'soil' && (
          <div className="space-y-4">
            {soilReports.length > 0 ? (
              soilReports.map((s) => (
                <div key={s.id} className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase">Report ID: #SOIL-{String(s.id).padStart(4, '0')}</span>
                      <h4 className="text-sm font-bold text-gray-900">Soil Health & Nutrient Analysis</h4>
                      <p className="text-[11px] text-gray-500">Date: {new Date(s.created_at).toLocaleDateString()}</p>
                    </div>
                    <button
                      onClick={() => api.downloadSoilPDF(s.id)}
                      className="px-3.5 py-1.5 rounded-xl bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs font-bold flex items-center gap-1.5 border border-forest-200 self-start sm:self-center transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-forest-800" />
                      <span>Download PDF</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-cream-dark/50 p-3 rounded-xl">
                    <div><span className="text-gray-400 text-[10px] block">Nitrogen:</span> <span className="font-bold">{s.nitrogen} kg/ha</span></div>
                    <div><span className="text-gray-400 text-[10px] block">Phosphorus:</span> <span className="font-bold">{s.phosphorus} kg/ha</span></div>
                    <div><span className="text-gray-400 text-[10px] block">Potassium:</span> <span className="font-bold">{s.potassium} kg/ha</span></div>
                    <div><span className="text-gray-400 text-[10px] block">pH:</span> <span className="font-bold">{s.soil_ph}</span></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-12 text-center text-xs text-gray-500">No soil reports on record.</p>
            )}
          </div>
        )}

        {/* Tab 3: Disease Scans History */}
        {activeTab === 'disease' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {diseaseScans.length > 0 ? (
              diseaseScans.map((d) => (
                <div key={d.id} className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-800 flex items-center justify-center shrink-0">
                    <ScanLine className="w-8 h-8 text-rose-600" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-400 font-bold uppercase">{d.crop_type} Diagnostic</span>
                    <h4 className="text-sm font-bold text-gray-900">{d.predicted_class}</h4>
                    <p className="text-xs font-semibold text-forest-800">
                      Confidence: {d.confidence_score}%
                    </p>
                    <p className="text-[10px] text-gray-400">Date: {new Date(d.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="col-span-2 py-12 text-center text-xs text-gray-500">No leaf disease scans on record.</p>
            )}
          </div>
        )}

        {/* Tab 4: Saved Articles */}
        {activeTab === 'saved' && (
          <div className="space-y-3">
            {savedArticles.length > 0 ? (
              savedArticles.map((s) => (
                <div key={s.id} className="p-5 rounded-2xl bg-white border border-gray-100 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-forest-800 font-bold uppercase">{s.article?.category}</span>
                    <h4 className="text-sm font-bold text-gray-900 mt-0.5">{s.article?.title}</h4>
                    <p className="text-xs text-gray-500 line-clamp-1">{s.article?.summary}</p>
                  </div>
                  <span className="text-xs text-forest-800 font-bold shrink-0 ml-4">
                    Bookmarked
                  </span>
                </div>
              ))
            ) : (
              <p className="py-12 text-center text-xs text-gray-500">No bookmarked articles yet.</p>
            )}
          </div>
        )}

      </div>

      {/* Edit Farm Modal */}
      {showEditFarm && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 animate-in zoom-in-95">
            <h3 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
              {t('btnEditFarm')}
            </h3>

            <form onSubmit={handleSaveFarm} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Farm Name</label>
                <input
                  type="text"
                  required
                  value={farmForm.farm_name}
                  onChange={(e) => setFarmForm({ ...farmForm, farm_name: e.target.value })}
                  placeholder="e.g. Green Valley Farm"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Farm Area</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={farmForm.farm_area}
                    onChange={(e) => setFarmForm({ ...farmForm, farm_area: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Area Unit</label>
                  <select
                    value={farmForm.area_unit}
                    onChange={(e) => setFarmForm({ ...farmForm, area_unit: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white font-medium"
                  >
                    <option value="Acres">Acres</option>
                    <option value="Hectares">Hectares</option>
                    <option value="Guntas">Guntas</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Soil Type</label>
                  <select
                    value={farmForm.soil_type}
                    onChange={(e) => setFarmForm({ ...farmForm, soil_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white font-medium"
                  >
                    <option value="Black Cotton Soil">Black Cotton Soil</option>
                    <option value="Alluvial Loam">Alluvial Loam</option>
                    <option value="Red Sandy Soil">Red Sandy Soil</option>
                    <option value="Clayey Loam">Clayey Loam</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={farmForm.location}
                    onChange={(e) => setFarmForm({ ...farmForm, location: e.target.value })}
                    placeholder="e.g. Tenali Mandal, AP"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditFarm(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-forest-800 text-white font-bold text-xs hover:bg-forest-900 shadow-sm"
                >
                  Save Farm Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
