import React, { useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { 
  ScanLine, 
  Upload, 
  Camera, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  ShieldAlert, 
  Leaf, 
  RefreshCw, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function CropDiseaseDetectionPage() {
  const { t } = useLanguage();

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [cropType, setCropType] = useState('all');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const cropOptions = [
    { value: 'all', label: 'All Supported Crops (Auto-Detect)' },
    { value: 'tomato', label: 'Tomato (టమోటా / टमाटर)' },
    { value: 'potato', label: 'Potato (బంగాళాదుంప / आलू)' },
    { value: 'rice', label: 'Rice / Paddy (వరి / धान)' },
    { value: 'cotton', label: 'Cotton (పత్తి / कपास)' },
    { value: 'corn', label: 'Corn / Maize (మొక్కజొన్న / मक्का)' }
  ];

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select a valid image file (JPEG, PNG, WebP).');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
      setResult(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (!file.type.startsWith('image/')) {
        setError('Please drop a valid image file.');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
      setResult(null);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError('');
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError('Please select or capture a crop leaf image first.');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('image', selectedFile);
    formData.append('crop_type', cropType);

    try {
      const res = await api.predictDisease(formData);
      setResult(res.result);
    } catch (err) {
      setError(err.message || 'Error executing AI disease diagnostic scanner.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold">
          <ScanLine className="w-3.5 h-3.5" />
          <span>Computer Vision Foliar Pathology Diagnostic</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-forest-950">
          {t('diseaseTitle')}
        </h1>
        <p className="text-sm text-gray-600">
          {t('diseaseSubtitle')}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Upload & Controls Card */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
            <span>Leaf Photo Input</span>
            <span className="text-[10px] text-gray-500 font-normal">Max 10MB</span>
          </h2>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-xs flex items-center gap-2 border border-red-200">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Crop Selector */}
          <div>
            <label className="block text-[11px] font-bold text-gray-700 mb-1">{t('selectCropType')}</label>
            <select
              value={cropType}
              onChange={(e) => setCropType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white font-medium"
            >
              {cropOptions.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Image Drag and Drop Area */}
          {!previewUrl ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-gray-300 hover:border-forest-800 rounded-3xl p-8 text-center cursor-pointer transition-colors bg-gray-50 hover:bg-forest-50/30 space-y-3"
            >
              <div className="w-14 h-14 rounded-2xl bg-forest-100 text-forest-800 flex items-center justify-center mx-auto">
                <Upload className="w-7 h-7 text-forest-800" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-800">{t('uploadPrompt')}</p>
                <p className="text-[10px] text-gray-400 mt-1">JPEG, PNG, WebP supported</p>
              </div>
            </div>
          ) : (
            <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-black/5">
              <img
                src={previewUrl}
                alt="Selected Leaf Preview"
                className="w-full h-64 object-cover object-center"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-3 right-3 p-2 rounded-xl bg-red-600 text-white hover:bg-red-700 shadow-md transition-colors"
                title="Remove image"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Hidden inputs for browse and mobile camera */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <input
            type="file"
            ref={cameraInputRef}
            onChange={handleFileChange}
            accept="image/*"
            capture="environment"
            className="hidden"
          />

          {/* Action Button Bar */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Upload className="w-4 h-4" />
              <span>Browse File</span>
            </button>
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="flex-1 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Camera className="w-4 h-4 text-forest-800" />
              <span>Take Photo</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || !selectedFile}
            className="w-full py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ScanLine className="w-4 h-4 text-gold" />
            <span>{loading ? t('analyzingText') : t('btnAnalyzeImage')}</span>
          </button>
        </div>

        {/* Diagnostic Results Card */}
        <div className="lg:col-span-7 space-y-6">
          {result ? (
            <div className="space-y-6 animate-in fade-in duration-300">
              
              {/* Main Classification Card */}
              <div className={`p-6 rounded-3xl text-white shadow-xl space-y-3 ${
                result.is_healthy ? 'bg-gradient-to-r from-emerald-800 to-forest-900' : 'bg-gradient-to-r from-red-900 via-rose-900 to-forest-950'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gold uppercase tracking-wider">
                    {t('diagnosisResult')}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black backdrop-blur">
                    {result.confidence_percent} {t('confidenceLevel')}
                  </span>
                </div>

                <h3 className="text-2xl font-black">{result.disease_name}</h3>
                <p className="text-xs text-white/90">
                  Target Host: <b>{result.crop}</b> • Diagnostic Model: {result.model_version}
                </p>
              </div>

              {/* Uncertainty Warning if image was unclear */}
              {result.is_uncertain && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Image Ambiguity Warning: </span>
                    <span>{result.uncertainty_note}</span>
                  </div>
                </div>
              )}

              {/* Symptoms */}
              <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-3">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Leaf className="w-4 h-4 text-forest-800" />
                  <span>{t('symptomsObserved')}</span>
                </h4>
                <ul className="space-y-1.5">
                  {result.symptoms.map((s, i) => (
                    <li key={i} className="text-xs text-gray-700 flex items-start gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-leaf shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Management Protocols: Organic vs Chemical */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-2">
                  <h5 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                    {t('organicTreatment')}
                  </h5>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    {result.organic_treatment}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-2">
                  <h5 className="text-xs font-bold text-blue-900 uppercase tracking-wider">
                    {t('chemicalTreatment')}
                  </h5>
                  <p className="text-xs text-blue-800 leading-relaxed">
                    {result.chemical_treatment}
                  </p>
                </div>
              </div>

              {/* Cultural Prevention & Agronomic Safety */}
              <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm space-y-3">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                  {t('preventivePractices')}
                </h4>
                <ul className="list-disc pl-4 space-y-1 text-xs text-gray-600">
                  {result.prevention.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>

                <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 mt-3 space-y-1">
                  <p className="font-bold text-gray-800">Extension Advisory:</p>
                  <p className="text-[11px] leading-relaxed">{result.expert_advisory}</p>
                  <p className="text-[10px] text-gray-500 italic pt-1 border-t border-gray-200 mt-2">
                    {result.disclaimer}
                  </p>
                </div>
              </div>

              {/* Try Another Button */}
              <button
                type="button"
                onClick={handleRemoveImage}
                className="w-full py-3 rounded-xl border border-forest-800 text-forest-800 hover:bg-forest-50 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{t('btnTryAnother')}</span>
              </button>

            </div>
          ) : (
            <div className="p-12 rounded-3xl bg-white border border-gray-100 shadow-sm text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-800 flex items-center justify-center mx-auto">
                <ScanLine className="w-8 h-8 text-rose-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Awaiting Crop Leaf Image</h3>
              <p className="text-xs text-gray-500 max-w-md mx-auto">
                Take a close-up photo of any suspicious leaf spot, yellowing margin, or mildew and upload it on the left panel to execute the AI diagnostic model.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
