import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  Sprout, 
  CloudSun, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  ChevronRight, 
  Droplet, 
  Sun, 
  Compass,
  ArrowRight
} from 'lucide-react';

export default function CropRecommendationPage() {
  const { t } = useLanguage();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    nitrogen: 85,
    phosphorus: 48,
    potassium: 42,
    soil_ph: 6.8,
    temperature: 26.5,
    humidity: 78.0,
    rainfall: 180.0,
    district: user?.district || 'Guntur',
    soil_type: 'Alluvial Loam',
    season: 'Kharif'
  });

  const [loading, setLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [results, setResults] = useState(null);
  const [savedId, setSavedId] = useState(null);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleAutoFillWeather = async () => {
    setWeatherLoading(true);
    setError('');
    try {
      const data = await api.getCurrentWeather(formData.district || 'Guntur');
      if (data) {
        setFormData(prev => ({
          ...prev,
          temperature: data.temperature || 26.0,
          humidity: data.humidity || 75.0,
          rainfall: 150.0 // Seasonal average estimate for region
        }));
        setSuccess(`Live weather fetched for ${data.location}: Temp ${data.temperature}°C, Humidity ${data.humidity}%`);
      }
    } catch (err) {
      setError('Could not fetch automated weather. Please input manually.');
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setResults(null);

    try {
      const res = await api.recommendCrop(formData);
      setResults(res.results);
      setSavedId(res.saved_id);
      setSuccess('Crop suitability evaluation complete!');
    } catch (err) {
      setError(err.message || 'Error running recommendation model.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!savedId) return;
    try {
      await api.downloadCropPDF(savedId);
    } catch (err) {
      setError('Failed to download PDF advisory.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-gold" />
          <span>Machine Learning Random Forest Classifier</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-950">
          {t('cropTitle')}
        </h1>
        <p className="text-sm text-gray-600">
          {t('cropSubtitle')}
        </p>
      </div>

      {/* Main Form and Output Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Input Parameters Form Card */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Sprout className="w-5 h-5 text-forest-800" />
              <span>Input Soil & Weather Values</span>
            </h2>
            <button
              type="button"
              onClick={handleAutoFillWeather}
              disabled={weatherLoading}
              className="text-[11px] font-bold text-forest-800 hover:text-forest-900 flex items-center gap-1 px-2.5 py-1 rounded-lg bg-forest-50 border border-forest-200"
            >
              <CloudSun className="w-3.5 h-3.5 text-amber-500" />
              <span>{weatherLoading ? 'Fetching...' : t('btnAutoWeather')}</span>
            </button>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2 border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs flex items-center gap-2 border border-emerald-200">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Macronutrients */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Nitrogen (N)</label>
                <input
                  type="number"
                  name="nitrogen"
                  step="0.1"
                  required
                  value={formData.nitrogen}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Phosphorus (P)</label>
                <input
                  type="number"
                  name="phosphorus"
                  step="0.1"
                  required
                  value={formData.phosphorus}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Potassium (K)</label>
                <input
                  type="number"
                  name="potassium"
                  step="0.1"
                  required
                  value={formData.potassium}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
            </div>

            {/* Soil pH & District */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Soil pH Level</label>
                <input
                  type="number"
                  name="soil_ph"
                  step="0.1"
                  min="3.0"
                  max="11.0"
                  required
                  value={formData.soil_ph}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">3.0 - 11.0</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">District / Region</label>
                <input
                  type="text"
                  name="district"
                  required
                  value={formData.district}
                  onChange={handleInputChange}
                  placeholder="e.g. Guntur"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Climatic Factors */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Temp (°C)</label>
                <input
                  type="number"
                  name="temperature"
                  step="0.1"
                  required
                  value={formData.temperature}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Humidity (%)</label>
                <input
                  type="number"
                  name="humidity"
                  step="0.1"
                  required
                  value={formData.humidity}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Rainfall (mm)</label>
                <input
                  type="number"
                  name="rainfall"
                  step="0.1"
                  required
                  value={formData.rainfall}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Soil Type and Season */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Soil Type</label>
                <select
                  name="soil_type"
                  value={formData.soil_type}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white"
                >
                  <option value="Alluvial Loam">Alluvial Loam</option>
                  <option value="Black Cotton Soil">Black Cotton Soil (Vertisol)</option>
                  <option value="Red Sandy Soil">Red Sandy Soil</option>
                  <option value="Clayey Loam">Clayey Loam</option>
                  <option value="Laterite Soil">Laterite Soil</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Target Season</label>
                <select
                  name="season"
                  value={formData.season}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white"
                >
                  <option value="Kharif">Kharif (Monsoon)</option>
                  <option value="Rabi">Rabi (Winter)</option>
                  <option value="Zaid">Zaid (Summer)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              <Sprout className="w-4 h-4 text-gold" />
              <span>{loading ? t('loading') : t('btnSubmitRec')}</span>
            </button>
          </form>
        </div>

        {/* Prediction Results Display Card */}
        <div className="lg:col-span-7 space-y-6">
          {results ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl bg-white border border-gray-100 shadow-sm gap-2">
                <div>
                  <h3 className="text-base font-extrabold text-forest-950">{t('recResultsTitle')}</h3>
                  <p className="text-xs text-gray-500">
                    Model Version: {results.model_version} • Cross-validated Accuracy: {results.model_accuracy}%
                  </p>
                </div>
                {savedId && (
                  <button
                    onClick={handleDownloadPDF}
                    className="px-3.5 py-1.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-gold" />
                    <span>{t('btnDownloadPDF')}</span>
                  </button>
                )}
              </div>

              {/* Recommendation Cards */}
              <div className="space-y-4">
                {results.recommendations.map((crop, idx) => (
                  <div 
                    key={crop.crop_key}
                    className={`p-6 rounded-3xl bg-white border shadow-sm transition-all ${
                      idx === 0 ? 'border-2 border-leaf/60 ring-2 ring-leaf/10' : 'border-gray-100'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                            idx === 0 ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-700'
                          }`}>
                            Rank #{idx + 1}
                          </span>
                          <span className="text-xs text-gray-500 font-semibold">{crop.category}</span>
                        </div>
                        <h4 className="text-xl font-extrabold text-forest-950 mt-1">{crop.name}</h4>
                      </div>

                      <div className="text-right">
                        <span className="text-lg font-black text-forest-800 bg-leaf/20 px-3 py-1 rounded-xl">
                          {crop.suitability_score}
                        </span>
                        <p className="text-[10px] text-gray-500 mt-1">{t('suitabilityScore')}</p>
                      </div>
                    </div>

                    {/* Crop Growing Conditions */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-cream-dark/60 text-xs mb-4">
                      <div>
                        <span className="text-[10px] text-gray-500 font-bold block">{t('seasonConsideration')}</span>
                        <span className="font-semibold text-gray-800">{crop.season}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-500 font-bold block">{t('waterReq')}</span>
                        <span className="font-semibold text-gray-800">{crop.water_requirement}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-500 font-bold block">Growth Duration</span>
                        <span className="font-semibold text-gray-800">{crop.growth_duration}</span>
                      </div>
                    </div>

                    {/* Scientific Reasons */}
                    <div className="space-y-2 mb-4">
                      <span className="text-xs font-bold text-gray-800 block">{t('keyReasons')}:</span>
                      <ul className="space-y-1">
                        {crop.reasons.map((r, i) => (
                          <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                            <CheckCircle className="w-3.5 h-3.5 text-leaf shrink-0 mt-0.5" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Guidance */}
                    <div className="pt-3 border-t border-gray-100 flex items-start gap-2 text-xs text-forest-900 bg-forest-50/50 p-3 rounded-xl">
                      <Sprout className="w-4 h-4 text-forest-800 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">{t('farmingGuidance')}: </span>
                        <span>{crop.guidance}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-white border border-gray-100 shadow-sm text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center mx-auto">
                <Sprout className="w-8 h-8 text-leaf" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Awaiting Soil & Climate Inputs</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Fill in your farm's soil chemical indices (N, P, K, pH) and seasonal weather on the left panel to execute the AI recommendation model.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
