import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Activity, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid 
} from 'recharts';

export default function SoilAnalysisPage() {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    nitrogen: 320,
    phosphorus: 32,
    potassium: 180,
    soil_ph: 7.2,
    electrical_conductivity: 0.85,
    organic_carbon: 0.62,
    soil_type: 'Black Cotton Soil',
    location: user?.district || 'Guntur, Andhra Pradesh'
  });

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.analyzeSoil(formData);
      setReport(res.report);
      setSavedId(res.saved_id);
    } catch (err) {
      setError(err.message || 'Soil analysis calculation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!savedId) return;
    try {
      await api.downloadSoilPDF(savedId);
    } catch (err) {
      setError('Could not download PDF report.');
    }
  };

  const chartData = report ? [
    { name: 'Nitrogen (N)', value: report.inputs.nitrogen, standard: 350, unit: 'kg/ha', status: report.analysis.nitrogen_analysis.status },
    { name: 'Phosphorus (P)', value: report.inputs.phosphorus, standard: 45, unit: 'kg/ha', status: report.analysis.phosphorus_analysis.status },
    { name: 'Potassium (K)', value: report.inputs.potassium, standard: 200, unit: 'kg/ha', status: report.analysis.potassium_analysis.status },
  ] : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
          <Activity className="w-3.5 h-3.5" />
          <span>ICAR Soil Science Health Card Methodology</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-950">
          {t('soilTitle')}
        </h1>
        <p className="text-sm text-gray-600">
          {t('soilSubtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form Inputs */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
            Enter Soil Test Laboratory Indices
          </h2>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2 border border-red-200">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Nitrogen (N)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  name="nitrogen"
                  value={formData.nitrogen}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Phosphorus (P)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  name="phosphorus"
                  value={formData.phosphorus}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Potassium (K)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  name="potassium"
                  value={formData.potassium}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Soil pH Level</label>
                <input
                  type="number"
                  step="0.1"
                  min="2.0"
                  max="14.0"
                  required
                  name="soil_ph"
                  value={formData.soil_ph}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">Target: 6.5 - 7.5</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">{t('fieldSoilType')}</label>
                <select
                  name="soil_type"
                  value={formData.soil_type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white"
                >
                  <option value="Black Cotton Soil">Black Cotton Soil (Vertisol)</option>
                  <option value="Alluvial Loam">Alluvial Loam</option>
                  <option value="Red Sandy Soil">Red Sandy Soil</option>
                  <option value="Clayey Loam">Clayey Loam</option>
                  <option value="Laterite Soil">Laterite Soil</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Elect. Cond. (EC)</label>
                <input
                  type="number"
                  step="0.01"
                  name="electrical_conductivity"
                  value={formData.electrical_conductivity}
                  onChange={handleChange}
                  placeholder="e.g. 0.85"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">dS/m (Salinity)</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Organic Carbon (OC)</label>
                <input
                  type="number"
                  step="0.01"
                  name="organic_carbon"
                  value={formData.organic_carbon}
                  onChange={handleChange}
                  placeholder="e.g. 0.65"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">% by weight</span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">Farm Location / Mandal</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Tenali Mandal, Guntur, AP"
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              <Activity className="w-4 h-4 text-leaf" />
              <span>{loading ? t('loading') : t('btnAnalyzeSoil')}</span>
            </button>
          </form>
        </div>

        {/* Results Analysis */}
        <div className="lg:col-span-7 space-y-6">
          {report ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Score Header */}
              <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-extrabold text-gray-900">{t('soilScore')}</h3>
                  <p className="text-xs text-gray-500">Based on ICAR Macro and Micro-nutrient balance standards</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-center px-4 py-2 rounded-2xl bg-forest-50 border border-forest-200">
                    <span className="text-2xl font-black text-forest-800">{report.analysis.overall_score}</span>
                    <span className="text-xs text-forest-800 font-bold"> / 100</span>
                  </div>
                  {savedId && (
                    <button
                      onClick={handleDownloadPDF}
                      className="px-3.5 py-2 rounded-xl bg-forest-800 text-white font-bold text-xs hover:bg-forest-900 transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <FileText className="w-3.5 h-3.5 text-gold" />
                      <span>{t('btnDownloadPDF')}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Nutrients Bar Chart */}
              <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                  Nutrient Measurements vs Standards (kg/ha)
                </h4>
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4B5563' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#4B5563' }} />
                      <Tooltip 
                        formatter={(val, name, props) => [`${val} kg/ha (Status: ${props.payload.status})`, 'Level']}
                        contentStyle={{ backgroundColor: '#166534', borderRadius: '12px', color: '#fff', fontSize: '11px' }}
                      />
                      <Bar dataKey="value" fill="#22C55E" radius={[6, 6, 0, 0]} barSize={45} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Status Breakdown Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-2xl bg-white border border-gray-100 shadow-sm">
                  <span className="text-[10px] text-gray-400 font-bold block uppercase">Nitrogen (N)</span>
                  <p className="text-sm font-extrabold text-gray-900 mt-1">{report.inputs.nitrogen} kg/ha</p>
                  <span className="text-[10px] font-bold text-forest-800">{report.analysis.nitrogen_analysis.status}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-gray-100 shadow-sm">
                  <span className="text-[10px] text-gray-400 font-bold block uppercase">Phosphorus (P)</span>
                  <p className="text-sm font-extrabold text-gray-900 mt-1">{report.inputs.phosphorus} kg/ha</p>
                  <span className="text-[10px] font-bold text-forest-800">{report.analysis.phosphorus_analysis.status}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-gray-100 shadow-sm">
                  <span className="text-[10px] text-gray-400 font-bold block uppercase">Potassium (K)</span>
                  <p className="text-sm font-extrabold text-gray-900 mt-1">{report.inputs.potassium} kg/ha</p>
                  <span className="text-[10px] font-bold text-forest-800">{report.analysis.potassium_analysis.status}</span>
                </div>
                <div className="p-3.5 rounded-2xl bg-white border border-gray-100 shadow-sm">
                  <span className="text-[10px] text-gray-400 font-bold block uppercase">Soil pH</span>
                  <p className="text-sm font-extrabold text-gray-900 mt-1">{report.inputs.soil_ph} pH</p>
                  <span className="text-[10px] font-bold text-forest-800">{report.analysis.ph_analysis.status}</span>
                </div>
              </div>

              {/* Agronomic Recommendations */}
              <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-forest-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-leaf" />
                  <span>{t('soilConditioning')}</span>
                </h4>
                <ul className="space-y-2">
                  {report.analysis.suggestions.map((sug, i) => (
                    <li key={i} className="text-xs text-gray-700 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-leaf shrink-0 mt-0.5" />
                      <span>{sug}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-gray-100">
                  <span className="text-xs font-bold text-gray-900 block mb-2">{t('suitableCropsList')}:</span>
                  <div className="flex flex-wrap gap-2">
                    {report.analysis.suitable_crops.map((c, i) => (
                      <span key={i} className="px-3 py-1 rounded-lg bg-forest-50 text-forest-900 text-xs font-semibold border border-forest-200">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-white border border-gray-100 shadow-sm text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-800 flex items-center justify-center mx-auto">
                <Activity className="w-8 h-8 text-leaf" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Awaiting Soil Test Data</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Submit soil chemical measurements to generate an interactive fertility score, nutrient breakdown chart, and conditioning advisory.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
