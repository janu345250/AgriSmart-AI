import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { 
  Sprout, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  ShieldCheck, 
  Package, 
  Leaf, 
  ArrowRight 
} from 'lucide-react';

export default function FertilizerAdvisoryPage() {
  const { t } = useLanguage();

  const [formData, setFormData] = useState({
    crop: 'Rice',
    growth_stage: 'Basal (At Sowing/Transplanting)',
    nitrogen: 45,
    phosphorus: 20,
    potassium: 30,
    farm_area: 2.0,
    area_unit: 'Acres',
    soil_type: 'Alluvial Loam'
  });

  const [advisory, setAdvisory] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cropOptions = [
    'Rice', 'Wheat', 'Maize', 'Cotton', 'Sugarcane', 'Chickpea', 
    'Pigeonpeas', 'Groundnut', 'Soybean', 'Potato', 'Tomato', 'Chilli', 'Onion', 'Banana', 'Mango'
  ];

  const stageOptions = [
    'Basal (At Sowing/Transplanting)',
    'Vegetative / Active Tillering',
    'Panicle Initiation / Flowering',
    'General Maintenance / Standard Schedule'
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await api.recommendFertilizer(formData);
      setAdvisory(res.advisory);
    } catch (err) {
      setError(err.message || 'Failed to calculate fertilizer requirements.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
          <Package className="w-3.5 h-3.5" />
          <span>Balanced Crop Nutrition & Split Dosing</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-950">
          {t('fertTitle')}
        </h1>
        <p className="text-sm text-gray-600">
          {t('fertSubtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Input Parameters Form Card */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
            Select Crop & Cultivation Parameters
          </h2>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2 border border-red-200">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">{t('selectCrop')}</label>
              <select
                name="crop"
                value={formData.crop}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white font-medium"
              >
                {cropOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-gray-700 mb-1">{t('growthStage')}</label>
              <select
                name="growth_stage"
                value={formData.growth_stage}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white font-medium"
              >
                {stageOptions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">{t('farmArea')}</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  name="farm_area"
                  value={formData.farm_area}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">{t('areaUnit')}</label>
                <select
                  name="area_unit"
                  value={formData.area_unit}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white font-medium"
                >
                  <option value="Acres">Acres</option>
                  <option value="Hectares">Hectares</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Soil N</label>
                <input
                  type="number"
                  required
                  name="nitrogen"
                  value={formData.nitrogen}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Soil P</label>
                <input
                  type="number"
                  required
                  name="phosphorus"
                  value={formData.phosphorus}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-gray-700 mb-1">Soil K</label>
                <input
                  type="number"
                  required
                  name="potassium"
                  value={formData.potassium}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
                <span className="text-[10px] text-gray-400">kg/ha</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              <Package className="w-4 h-4 text-gold" />
              <span>{loading ? t('loading') : t('btnCalculateFert')}</span>
            </button>
          </form>
        </div>

        {/* Results Advisory Card */}
        <div className="lg:col-span-7 space-y-6">
          {advisory ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Header Card */}
              <div className="p-6 rounded-3xl bg-forest-900 text-white shadow-xl space-y-2">
                <span className="text-xs font-bold text-gold uppercase tracking-wider">
                  Nutrient Prescription
                </span>
                <h3 className="text-2xl font-black">{advisory.crop} — {advisory.growth_stage}</h3>
                <p className="text-xs text-forest-200 leading-relaxed pt-1">
                  {advisory.stage_guidance}
                </p>
              </div>

              {/* Deficiencies Alert */}
              {advisory.deficiencies && advisory.deficiencies.length > 0 && (
                <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-amber-900">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <span>Identified Soil Nutrient Deficiencies</span>
                  </h4>
                  <div className="space-y-2">
                    {advisory.deficiencies.map((d, i) => (
                      <div key={i} className="text-xs">
                        <span className="font-bold">{d.nutrient} ({d.status} - {d.severity} Priority): </span>
                        <span className="text-amber-800">{d.symptoms}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommended Commercial Fertilizer Products */}
              <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-forest-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-forest-800" />
                  <span>{t('recommendedProducts')}</span>
                </h4>
                <div className="space-y-3">
                  {advisory.recommended_products.map((prod, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-cream-dark/60 border border-forest-100/60 space-y-1">
                      <div className="flex items-center justify-between">
                        <h5 className="text-sm font-black text-gray-900">{prod.fertilizer}</h5>
                        <span className="px-2.5 py-0.5 rounded-full bg-forest-800 text-white text-xs font-bold">
                          {prod.dosage}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600"><b>Method:</b> {prod.application_method}</p>
                      <p className="text-[11px] text-gray-500 italic"><b>Benefit:</b> {prod.purpose}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Organic Amendments */}
              <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-4">
                <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 text-emerald-600" />
                  <span>{t('organicAlternatives')}</span>
                </h4>
                <div className="space-y-3">
                  {advisory.organic_amendments.map((org, i) => (
                    <div key={i} className="p-3.5 rounded-xl border border-gray-100 text-xs space-y-1">
                      <div className="flex items-center justify-between font-bold text-gray-900">
                        <span>{org.name}</span>
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">{org.dosage}</span>
                      </div>
                      <p className="text-gray-600 text-[11px]">{org.benefits}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Precautions & Disclaimers */}
              <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 text-xs space-y-2 text-gray-600">
                <span className="font-bold text-gray-800 block">{t('dosagePrecautions')}:</span>
                <ul className="list-disc pl-4 space-y-1 text-[11px]">
                  {advisory.precautions.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
                <p className="text-[10px] text-gray-500 pt-2 border-t border-gray-200 leading-relaxed italic">
                  {advisory.disclaimer}
                </p>
              </div>

            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-white border border-gray-100 shadow-sm text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto">
                <Package className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Awaiting Crop Selection</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Select your crop, current growth stage, and soil nutrient levels on the left panel to receive scientific split-dose recommendations.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
