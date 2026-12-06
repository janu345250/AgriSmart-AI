import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Search, 
  MapPin, 
  Calendar, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  IndianRupee,
  RefreshCw,
  Info
} from 'lucide-react';

export default function MarketPricePage() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [sourceNotice, setSourceNotice] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const fetchPrices = async () => {
    setLoading(true);
    try {
      const res = await api.getMarketPrices({
        crop: selectedCrop,
        district: selectedDistrict,
        search: searchTerm
      });
      setPrices(res.prices || []);
      setSourceNotice(res.source_notice || 'Demonstration Data based on APMC benchmarks');
      setLastUpdated(res.last_updated || new Date().toISOString().split('T')[0]);
    } catch (err) {
      console.error("Market fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, [selectedCrop, selectedDistrict]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPrices();
  };

  const cropFilters = ['All', 'Paddy', 'Cotton', 'Red Gram', 'Maize', 'Soybean', 'Chilli', 'Tomato', 'Wheat', 'Groundnut'];
  const districtFilters = ['All', 'Hyderabad', 'Secunderabad', 'Warangal', 'Vikarabad', 'Nizamabad', 'Adilabad', 'Khammam', 'Rangareddy', 'Jogulamba Gadwal'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-forest-900 to-forest-800 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 border border-amber-400/30 text-xs font-bold tracking-wide">
              <TrendingUp className="w-3.5 h-3.5 text-gold" />
              <span>APMC Mandi Price Intelligence & Daily Arrivals</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Agricultural Market Prices & Trends
            </h1>
            <p className="text-sm text-gray-200 max-w-2xl font-normal">
              Track minimum, maximum, and modal wholesale prices across state agricultural produce market yards to make informed crop harvesting, drying, and selling decisions.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl p-4 text-center min-w-[210px]">
            <p className="text-[11px] text-gray-300 font-medium">Data Integrity Notice</p>
            <p className="text-xs font-bold text-gold mt-1">Live Demo Benchmarks</p>
            <p className="text-[10px] text-gray-400 mt-0.5">Updated: {lastUpdated}</p>
          </div>
        </div>
      </div>

      {/* Notice Banner */}
      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-amber-700 shrink-0" />
          <span><strong>Notice:</strong> {sourceNotice}. Mandi prices are updated every 24 hours based on daily physical arrival auctions.</span>
        </div>
        <button
          onClick={fetchPrices}
          className="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 transition-colors flex items-center gap-1 font-bold text-[11px]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* 2. Search & Filters Bar */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
        
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by crop, mandi name, or district..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-sm transition-all"
          >
            Search Prices
          </button>
        </form>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-bold text-gray-500 uppercase">Crop:</span>
          {cropFilters.map((c) => (
            <button
              key={c}
              onClick={() => setSelectedCrop(c === 'All' ? '' : c)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                (c === 'All' && !selectedCrop) || selectedCrop === c
                  ? 'bg-forest-800 text-white shadow-xs'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

      </div>

      {/* 3. Market Cards / Table Layout */}
      {loading ? (
        <div className="p-12 text-center space-y-3">
          <div className="w-8 h-8 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-gray-500 font-semibold">Loading mandi auction rates...</p>
        </div>
      ) : prices.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {prices.map((item, idx) => {
            const isUp = item.price_trend === 'up';
            const isDown = item.price_trend === 'down';
            return (
              <div key={idx} className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow space-y-4">
                
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-forest-950 text-base">
                      {item.crop_name}
                    </h3>
                    <p className="text-[11px] text-gray-500 font-medium">Variety: {item.variety}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 ${
                    isUp 
                      ? 'bg-green-100 text-green-800' 
                      : isDown 
                      ? 'bg-red-100 text-red-800' 
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {isUp && <TrendingUp className="w-3 h-3 text-green-700" />}
                    {isDown && <TrendingDown className="w-3 h-3 text-red-700" />}
                    {!isUp && !isDown && <Minus className="w-3 h-3 text-gray-500" />}
                    <span>{item.price_trend === 'up' ? `+${item.trend_percentage}%` : item.price_trend === 'down' ? `${item.trend_percentage}%` : 'Stable'}</span>
                  </span>
                </div>

                {/* Mandi & District */}
                <div className="flex items-center gap-1.5 text-xs text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <MapPin className="w-3.5 h-3.5 text-forest-800 shrink-0" />
                  <span className="font-semibold text-gray-800">{item.market_name}</span>
                  <span className="text-gray-400">•</span>
                  <span>{item.district}, {item.state}</span>
                </div>

                {/* Price Highlights */}
                <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-gray-100">
                  <div className="p-2 rounded-xl bg-gray-50">
                    <p className="text-[10px] text-gray-500 font-semibold uppercase">Min Price</p>
                    <p className="text-sm font-bold text-gray-700">₹{item.min_price}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-forest-50 border border-forest-100">
                    <p className="text-[10px] text-forest-800 font-bold uppercase">Modal Price</p>
                    <p className="text-base font-black text-forest-900">₹{item.modal_price}</p>
                  </div>
                  <div className="p-2 rounded-xl bg-gray-50">
                    <p className="text-[10px] text-gray-500 font-semibold uppercase">Max Price</p>
                    <p className="text-sm font-bold text-gray-700">₹{item.max_price}</p>
                  </div>
                </div>

                {/* Footer Metadata */}
                <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1">
                  <span>Unit: {item.unit}</span>
                  <span className="truncate max-w-[150px]">{item.source}</span>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-12 text-center space-y-2 border border-gray-100">
          <p className="text-sm font-bold text-gray-800">No market prices found matching your filter.</p>
          <p className="text-xs text-gray-500">Try clearing the search query or selecting a different crop category.</p>
        </div>
      )}

    </div>
  );
}
