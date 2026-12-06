import React, { useState } from 'react';
import { api } from '../services/api';
import { 
  Droplets, 
  Sprout, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  Zap, 
  CloudRain, 
  Thermometer, 
  Compass, 
  Layers,
  Clock,
  Sparkles
} from 'lucide-react';

export default function IrrigationManagementPage() {
  const [formData, setFormData] = useState({
    crop_name: 'Rice / Paddy',
    soil_type: 'Loamy',
    soil_moisture: 38.0,
    temperature: 31.0,
    rainfall_forecast_mm: 0.0,
    land_area_acres: 2.5
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const crops = [
    'Rice / Paddy',
    'Wheat',
    'Cotton',
    'Maize (Corn)',
    'Sugarcane',
    'Soybean',
    'Tomato / Vegetables',
    'Chilli / Pepper',
    'Groundnut',
    'Pulses (Redgram / Chickpea)'
  ];

  const soils = [
    'Clayey',
    'Black Soil',
    'Loamy',
    'Alluvial Soil',
    'Red Soil',
    'Sandy'
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await api.calculateIrrigation(formData);
      if (res.success) {
        setResult(res);
      } else {
        setError(res.error || 'Failed to compute irrigation schedule.');
      }
    } catch (err) {
      setError(err.message || 'Error communicating with irrigation advisory service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-forest-900 to-forest-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-200 border border-teal-400/30 text-xs font-bold tracking-wide">
              <Droplets className="w-3.5 h-3.5 text-teal-300" />
              <span>Smart Hydrology & Evapotranspiration (ETc) Modeling</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Irrigation Management Module
            </h1>
            <p className="text-sm text-gray-200 max-w-2xl font-normal">
              Scientific water scheduling balancing crop transpiration demand, soil moisture levels, and forecasted precipitation to prevent waterlogging and minimize pumping energy costs.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-4 text-center min-w-[200px]">
            <p className="text-[11px] text-gray-300 font-medium">Water Conservation Target</p>
            <p className="text-xl font-black text-teal-300 mt-0.5">Up to 40% Savings</p>
            <p className="text-[10px] text-gray-400">Via micro-drip & AWD scheduling</p>
          </div>
        </div>
      </div>

      {/* 2. Grid Layout: Inputs & Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form: 5 Columns */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-3xl shadow-sm border border-gray-100 space-y-5">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-teal-700" />
              Field Moisture & Climate Inputs
            </span>
            <span className="text-xs text-gray-400">Real-time Calculation</span>
          </h2>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Crop Name */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Target Crop
              </label>
              <select
                name="crop_name"
                value={formData.crop_name}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-forest-800 focus:outline-none"
              >
                {crops.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Soil Type */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Soil Texture Classification
              </label>
              <select
                name="soil_type"
                value={formData.soil_type}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-forest-800 focus:outline-none"
              >
                {soils.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Soil Moisture */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-gray-700">
                  Current Soil Moisture (%)
                </label>
                <span className="text-xs font-black text-forest-800">{formData.soil_moisture}%</span>
              </div>
              <input
                type="range"
                name="soil_moisture"
                min="10"
                max="95"
                step="1"
                value={formData.soil_moisture}
                onChange={handleChange}
                className="w-full accent-forest-800 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                <span>10% (Severely Parched)</span>
                <span>50% (Moderate)</span>
                <span>95% (Saturated)</span>
              </div>
            </div>

            {/* Environmental Parameters */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Temperature (°C)
                </label>
                <input
                  type="number"
                  name="temperature"
                  step="0.5"
                  value={formData.temperature}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Rain Forecast (mm)
                </label>
                <input
                  type="number"
                  name="rainfall_forecast_mm"
                  step="1"
                  value={formData.rainfall_forecast_mm}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Land Area */}
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Cultivated Land Area (Acres)
              </label>
              <input
                type="number"
                name="land_area_acres"
                step="0.1"
                min="0.1"
                value={formData.land_area_acres}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md shadow-forest-800/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Computing Water Requirements...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-gold" />
                  <span>Calculate Irrigation Advisory</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Results: 7 Columns */}
        <div className="lg:col-span-7 space-y-6">
          {result ? (
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-gray-100 space-y-6">
              
              {/* Need Status Pill */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                <div>
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Diagnostic Conclusion
                  </span>
                  <h3 className="text-2xl font-extrabold text-forest-950 mt-0.5">
                    {result.crop_name} on {result.soil_type}
                  </h3>
                </div>

                <div className={`px-4 py-2 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                  result.irrigation_need === 'Critical Need'
                    ? 'bg-red-100 text-red-800 border border-red-200'
                    : result.irrigation_need === 'Moderate Need'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : result.irrigation_need === 'Postpone Irrigation'
                    ? 'bg-blue-100 text-blue-800 border border-blue-200'
                    : 'bg-green-100 text-green-800 border border-green-200'
                }`}>
                  <Droplets className="w-4 h-4" />
                  <span>{result.irrigation_need}</span>
                </div>
              </div>

              {/* Water Volume & Frequency Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-teal-50/80 border border-teal-100 text-center">
                  <p className="text-[11px] text-gray-600 font-semibold uppercase">Water Volume Needed</p>
                  <p className="text-2xl font-black text-teal-900 mt-0.5">
                    {result.water_volume_liters.toLocaleString()} <span className="text-xs font-bold text-gray-500">Liters</span>
                  </p>
                  <p className="text-[10px] text-gray-500 mt-1">For {result.land_area_acres} acres</p>
                </div>

                <div className="p-4 rounded-2xl bg-forest-50/80 border border-forest-100 text-center">
                  <p className="text-[11px] text-gray-600 font-semibold uppercase">Soil Drainage Rate</p>
                  <p className="text-xl font-black text-forest-900 mt-0.5">{result.soil_drainage}</p>
                  <p className="text-[10px] text-gray-500 mt-1">{result.soil_type} characteristic</p>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-100 text-center">
                  <p className="text-[11px] text-gray-600 font-semibold uppercase">Current Moisture</p>
                  <p className="text-2xl font-black text-amber-900 mt-0.5">{result.soil_moisture}%</p>
                  <p className="text-[10px] text-gray-500 mt-1">At {result.temperature}°C ambient</p>
                </div>
              </div>

              {/* Suggested Frequency Banner */}
              <div className="p-4 rounded-2xl bg-forest-800 text-white space-y-1">
                <p className="text-[10px] text-gold uppercase tracking-wider font-bold">Recommended Pumping Schedule</p>
                <p className="text-sm font-semibold">{result.suggested_frequency}</p>
              </div>

              {/* Irrigation Alerts */}
              {result.alerts && result.alerts.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                    Field Alerts & Warnings
                  </h4>
                  {result.alerts.map((alert, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                      <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>{alert}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Recommended Methods & Conservation Tips */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-leaf-dark" />
                  Water-Saving Techniques & Best Practices
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {result.water_saving_tips.map((tip, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-700 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-forest-800 mt-1.5 shrink-0" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-white rounded-3xl p-10 shadow-sm border border-gray-100 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-teal-50 text-teal-700 flex items-center justify-center mx-auto">
                <Droplets className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-forest-950">
                  Ready to Optimize Irrigation Schedule
                </h3>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Adjust your crop, soil type, and moisture sliders on the left, then click Calculate to generate water volume requirements and scheduling advice.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
