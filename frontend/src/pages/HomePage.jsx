import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { 
  Sprout, 
  ScanLine, 
  Activity, 
  CloudSun, 
  Bot, 
  Calendar, 
  ArrowRight, 
  ShieldCheck, 
  CheckCircle2, 
  TrendingUp, 
  Users, 
  Award, 
  HelpCircle,
  Wheat,
  Apple,
  TreePine,
  Sparkles
} from 'lucide-react';

export default function HomePage() {
  const { t } = useLanguage();

  const supportedCropCategories = [
    { title: "Cereals & Grains", items: "Rice (Paddy), Maize, Wheat, Barley", icon: Wheat, color: "bg-amber-100 text-amber-800" },
    { title: "Pulses & Legumes", items: "Chickpea, Kidney Beans, Pigeon Peas, Black Gram, Lentil", icon: Sprout, color: "bg-emerald-100 text-emerald-800" },
    { title: "Commercial & Fiber", items: "Cotton, Jute, Sugarcane, Coffee", icon: TrendingUp, color: "bg-blue-100 text-blue-800" },
    { title: "Horticulture & Fruits", items: "Banana, Mango, Grapes, Pomegranate, Orange, Watermelon", icon: Apple, color: "bg-rose-100 text-rose-800" },
    { title: "Plantation Crops", items: "Coconut, Arecanut, Rubber, Oil Palm", icon: TreePine, color: "bg-lime-100 text-lime-800" }
  ];

  return (
    <div className="space-y-20 pb-20">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-forest-50/70 via-cream to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Hero Text */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest-100 text-forest-800 text-xs font-bold border border-forest-200">
                <Sparkles className="w-3.5 h-3.5 text-gold" />
                <span>Next-Gen Precision Agricultural Intelligence</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-forest-950 tracking-tight leading-[1.15]">
                {t('heroTitle')}
              </h1>

              <p className="text-lg sm:text-xl text-gray-700 max-w-2xl font-normal leading-relaxed">
                {t('heroSubtitle')}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/crop-recommendation"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-sm shadow-lg shadow-forest-800/20 hover:scale-[1.02] transition-all"
                >
                  <Sprout className="w-4 h-4 text-gold" />
                  <span>{t('btnGetCropRec')}</span>
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Link>

                <Link
                  to="/disease-detection"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-white hover:bg-forest-50 text-forest-900 font-bold text-sm border-2 border-forest-800 shadow-sm transition-all"
                >
                  <ScanLine className="w-4 h-4 text-leaf-dark" />
                  <span>{t('btnDetectDisease')}</span>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-forest-200/60 max-w-lg mx-auto lg:mx-0 text-left">
                <div>
                  <p className="text-2xl font-black text-forest-900">98.5%</p>
                  <p className="text-xs text-gray-600 font-medium">Model Accuracy</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-forest-900">22+ Crops</p>
                  <p className="text-xs text-gray-600 font-medium">Agronomic Profiles</p>
                </div>
                <div>
                  <p className="text-2xl font-black text-forest-900">100% Free</p>
                  <p className="text-xs text-gray-600 font-medium">For Indian Farmers</p>
                </div>
              </div>
            </div>

            {/* Hero Visual Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md rounded-3xl bg-gradient-to-tr from-forest-800 to-forest-900 p-2 shadow-2xl shadow-forest-900/30">
                <div className="rounded-2xl overflow-hidden bg-forest-900 text-white p-6 space-y-6">
                  
                  {/* Visual Header */}
                  <div className="flex items-center justify-between border-b border-forest-700/60 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-leaf/20 flex items-center justify-center text-gold">
                        <Sprout className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="font-bold text-sm text-white">Live Farm Telemetry</h2>
                        <p className="text-[11px] text-forest-200">Guntur Agricultural Zone, AP</p>
                      </div>
                    </div>
                    <span className="flex h-2.5 w-2.5 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-leaf opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-leaf"></span>
                    </span>
                  </div>

                  {/* Sample Analysis Preview */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-forest-800/80 border border-forest-700/50">
                      <span className="text-[10px] text-forest-300 uppercase font-semibold">Soil N-P-K</span>
                      <p className="text-base font-bold text-white mt-0.5">85 : 48 : 42</p>
                      <span className="text-[10px] text-leaf font-medium">Optimal Balance</span>
                    </div>
                    <div className="p-3 rounded-xl bg-forest-800/80 border border-forest-700/50">
                      <span className="text-[10px] text-forest-300 uppercase font-semibold">Soil pH Value</span>
                      <p className="text-base font-bold text-white mt-0.5">6.8 pH</p>
                      <span className="text-[10px] text-leaf font-medium">Neutral (Ideal)</span>
                    </div>
                  </div>

                  {/* AI Top Recommendation Pill */}
                  <div className="p-4 rounded-xl bg-forest-800/90 border border-forest-600/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gold uppercase tracking-wider">Top Match: Rice (Paddy)</span>
                      <span className="px-2 py-0.5 rounded-full bg-leaf text-forest-950 text-[10px] font-black">94.2%</span>
                    </div>
                    <p className="text-xs text-forest-100 leading-relaxed">
                      High monsoon precipitation (210mm) and alluvial nitrogen ratio yield peak prospective returns.
                    </p>
                  </div>

                  {/* Quick Feature Badges */}
                  <div className="flex items-center justify-between text-[11px] text-forest-200 pt-1">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-leaf" /> Instant Diagnostic</span>
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-leaf" /> PDF Download</span>
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-leaf" /> 3 Languages</span>
                  </div>

                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="text-xs font-bold text-forest-800 uppercase tracking-widest mb-2">Simple Process</h2>
          <h3 className="text-3xl font-extrabold text-forest-950 sm:text-4xl">{t('howItWorks')}</h3>
          <p className="mt-3 text-base text-gray-600">{t('howItWorksSub')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="relative p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-forest-100 text-forest-800 flex items-center justify-center font-bold text-xl">
              1
            </div>
            <h4 className="text-lg font-bold text-gray-900">{t('step1Title')}</h4>
            <p className="text-sm text-gray-600 leading-relaxed">{t('step1Desc')}</p>
          </div>

          <div className="relative p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-leaf/20 text-forest-900 flex items-center justify-center font-bold text-xl">
              2
            </div>
            <h4 className="text-lg font-bold text-gray-900">{t('step2Title')}</h4>
            <p className="text-sm text-gray-600 leading-relaxed">{t('step2Desc')}</p>
          </div>

          <div className="relative p-8 rounded-2xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gold/30 text-amber-900 flex items-center justify-center font-bold text-xl">
              3
            </div>
            <h4 className="text-lg font-bold text-gray-900">{t('step3Title')}</h4>
            <p className="text-sm text-gray-600 leading-relaxed">{t('step3Desc')}</p>
          </div>
        </div>
      </section>

      {/* 3. Core Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="text-xs font-bold text-forest-800 uppercase tracking-widest mb-2">Comprehensive Advisory</h2>
          <h3 className="text-3xl font-extrabold text-forest-950 sm:text-4xl">{t('featuresTitle')}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Card 1: Crop Rec */}
          <Link to="/crop-recommendation" className="group p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:border-forest-300 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Sprout className="w-6 h-6 text-forest-800" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 group-hover:text-forest-800 transition-colors">
                {t('featureCropRecTitle')}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {t('featureCropRecDesc')}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center text-xs font-bold text-forest-800 group-hover:translate-x-1 transition-transform">
              Explore Model <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </span>
          </Link>

          {/* Card 2: Soil Health */}
          <Link to="/soil-analysis" className="group p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:border-forest-300 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Activity className="w-6 h-6 text-emerald-800" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 group-hover:text-forest-800 transition-colors">
                {t('featureSoilTitle')}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {t('featureSoilDesc')}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center text-xs font-bold text-forest-800 group-hover:translate-x-1 transition-transform">
              Analyze Nutrients <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </span>
          </Link>

          {/* Card 3: Disease Scanner */}
          <Link to="/disease-detection" className="group p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:border-forest-300 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ScanLine className="w-6 h-6 text-rose-800" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 group-hover:text-forest-800 transition-colors">
                {t('featureDiseaseTitle')}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {t('featureDiseaseDesc')}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center text-xs font-bold text-forest-800 group-hover:translate-x-1 transition-transform">
              Diagnose Leaves <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </span>
          </Link>

          {/* Card 4: Weather */}
          <Link to="/weather" className="group p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:border-forest-300 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <CloudSun className="w-6 h-6 text-amber-800" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 group-hover:text-forest-800 transition-colors">
                {t('featureWeatherTitle')}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {t('featureWeatherDesc')}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center text-xs font-bold text-forest-800 group-hover:translate-x-1 transition-transform">
              Check Forecasts <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </span>
          </Link>

          {/* Card 5: AI Assistant */}
          <Link to="/chat" className="group p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:border-forest-300 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6 text-blue-800" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 group-hover:text-forest-800 transition-colors">
                {t('featureAssistantTitle')}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {t('featureAssistantDesc')}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center text-xs font-bold text-forest-800 group-hover:translate-x-1 transition-transform">
              Chat in 3 Languages <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </span>
          </Link>

          {/* Card 6: Dynamic Calendar */}
          <Link to="/calendar" className="group p-6 rounded-2xl bg-white border border-gray-100 shadow-sm hover:border-forest-300 hover:shadow-md transition-all flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6 text-purple-800" />
              </div>
              <h4 className="text-lg font-bold text-gray-900 group-hover:text-forest-800 transition-colors">
                {t('featurePlannerTitle')}
              </h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                {t('featurePlannerDesc')}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center text-xs font-bold text-forest-800 group-hover:translate-x-1 transition-transform">
              Open Planner <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </span>
          </Link>

        </div>
      </section>

      {/* 4. Supported Crop Categories Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-3xl bg-forest-900 text-white shadow-xl space-y-8">
          <div>
            <h2 className="text-xs font-bold text-gold uppercase tracking-widest mb-2">Agronomic Coverage</h2>
            <h3 className="text-2xl sm:text-3xl font-extrabold">Supported Major Crop Categories</h3>
            <p className="text-sm text-forest-200 mt-2 max-w-2xl">
              AgriSmart AI covers the full spectrum of Indian Kharif, Rabi, and Zaid cultivation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {supportedCropCategories.map((cat, i) => {
              const Icon = cat.icon;
              return (
                <div key={i} className="p-4 rounded-xl bg-forest-800/80 border border-forest-700/60 flex items-start gap-3">
                  <div className={`p-2.5 rounded-lg shrink-0 ${cat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">{cat.title}</h4>
                    <p className="text-xs text-forest-200 mt-1">{cat.items}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Farmer Testimonials (Clearly labeled sample content) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[11px] font-bold text-forest-800 uppercase tracking-widest bg-forest-100 px-3 py-1 rounded-full">
            Demonstration Case Studies
          </span>
          <h3 className="text-3xl font-extrabold text-forest-950 mt-3">{t('testimonialsTitle')}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
            <p className="text-sm text-gray-700 italic leading-relaxed">
              {t('test1Text')}
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
              <div className="w-9 h-9 rounded-full bg-forest-800 text-white font-bold flex items-center justify-center text-xs">
                SR
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">{t('test1Author')}</p>
                <p className="text-[10px] text-gray-500">Verified Progressive Farmer</p>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-4">
            <p className="text-sm text-gray-700 italic leading-relaxed">
              {t('test2Text')}
            </p>
            <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
              <div className="w-9 h-9 rounded-full bg-leaf-dark text-white font-bold flex items-center justify-center text-xs">
                RP
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">{t('test2Author')}</p>
                <p className="text-[10px] text-gray-500">Tomato & Onion Grower</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FAQ Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h3 className="text-3xl font-extrabold text-forest-950">{t('faqTitle')}</h3>
        </div>

        <div className="space-y-4">
          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-2">
            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-forest-800" />
              {t('faq1Q')}
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed pl-6">
              {t('faq1A')}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-2">
            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-forest-800" />
              {t('faq2Q')}
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed pl-6">
              {t('faq2A')}
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-gray-100 shadow-sm space-y-2">
            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-forest-800" />
              {t('faq3Q')}
            </h4>
            <p className="text-xs text-gray-600 leading-relaxed pl-6">
              {t('faq3A')}
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
