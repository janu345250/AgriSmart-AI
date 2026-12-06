import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Navigation, 
  MapPin, 
  Compass, 
  Clock, 
  Route as RouteIcon, 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  Building2, 
  Store, 
  Warehouse, 
  FlaskConical, 
  Droplets, 
  ChevronRight,
  TrendingDown,
  Layers,
  Fuel,
  Info
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet's default icon path issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom colored map markers using SVG
const createCustomIcon = (bgColor, label) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="background-color: ${bgColor}; width: 34px; height: 34px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.35); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 13px;">
        ${label}
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -20]
  });
};

const startIcon = createCustomIcon('#16a34a', 'A'); // Green Start
const destIcon = createCustomIcon('#dc2626', 'B');  // Red Goal
const intermediateIcon = createCustomIcon('#2563eb', '•'); // Blue Node

// Helper component to auto-pan / fit bounds
function MapAutoBounds({ pathNodes }) {
  const map = useMap();
  useEffect(() => {
    if (pathNodes && pathNodes.length > 0) {
      const bounds = L.latLngBounds(pathNodes.map(n => [n.lat, n.lon]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [pathNodes, map]);
  return null;
}

export default function SmartRouteFinderPage() {
  const { user } = useAuth();

  const [villages, setVillages] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedVillage, setSelectedVillage] = useState('');
  const [selectedDestination, setSelectedDestination] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [optimizationMode, setOptimizationMode] = useState('distance'); // 'distance' | 'time'

  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [routeResult, setRouteResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  // Category filters
  const categories = [
    { id: 'all', label: 'All Services', icon: Layers },
    { id: 'fertilizer_shop', label: 'Fertilizer Depots', icon: Store },
    { id: 'seed_store', label: 'Seed Banks', icon: Building2 },
    { id: 'agricultural_market', label: 'APMC Markets', icon: Store },
    { id: 'soil_testing_lab', label: 'Soil Testing Labs', icon: FlaskConical },
    { id: 'warehouse', label: 'Warehouses & Silos', icon: Warehouse },
    { id: 'irrigation_service', label: 'Irrigation Centers', icon: Droplets }
  ];

  useEffect(() => {
    const initData = async () => {
      setFetchingData(true);
      try {
        const [vRes, sRes, hRes] = await Promise.all([
          api.getVillages(),
          api.getAgriServices(),
          api.getRouteHistory().catch(() => ({ history: [] }))
        ]);

        if (vRes.villages && vRes.villages.length > 0) {
          setVillages(vRes.villages);
          setSelectedVillage(vRes.villages[0].id);
        }
        if (sRes.services && sRes.services.length > 0) {
          setServices(sRes.services);
          setSelectedDestination(sRes.services[0].id);
        }
        setHistory(hRes.history || []);
      } catch (err) {
        console.error("Route finder init error:", err);
        setError("Failed to load road graph data. Backend might be restarting.");
      } finally {
        setFetchingData(false);
      }
    };

    initData();
  }, []);

  const handleCalculateRoute = async (e) => {
    if (e) e.preventDefault();
    if (!selectedVillage || !selectedDestination) {
      setError('Please select both a start village and a destination facility.');
      return;
    }

    setLoading(true);
    setError('');
    setRouteResult(null);

    try {
      const res = await api.calculateAStarRoute({
        start_id: selectedVillage,
        goal_id: selectedDestination,
        optimization: optimizationMode
      });

      if (res.success) {
        setRouteResult(res);
        // Refresh history
        api.getRouteHistory().then(h => setHistory(h.history || [])).catch(() => {});
      } else {
        setError(res.error || 'No connected path could be found.');
      }
    } catch (err) {
      setError(err.message || 'Error executing Python A* search algorithm.');
    } finally {
      setLoading(false);
    }
  };

  const filteredServices = activeCategory === 'all' 
    ? services 
    : services.filter(s => s.type === activeCategory);

  // Compute polyline coordinates for Leaflet
  const polylineCoords = routeResult?.path_nodes?.map(n => [n.lat, n.lon]) || [];
  const defaultCenter = [17.35, 78.45]; // Hyderabad agrarian corridor

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-forest-900 via-forest-800 to-forest-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-12 -translate-y-8 w-72 h-72 bg-leaf/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/20 text-gold-light border border-gold/30 text-xs font-bold tracking-wide">
              <Zap className="w-3.5 h-3.5 text-gold" />
              <span>AI Heuristic Search Engine: f(n) = g(n) + h(n)</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              A* Smart Agriculture Route Finder
            </h1>
            <p className="text-sm text-forest-100/90 max-w-2xl font-normal">
              Execute live road graph pathfinding across agricultural corridors. Optimal route calculation connecting farmer villages to fertilizer depots, certified seed stores, soil testing labs, APMC market terminals, and warehouses.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl px-4 py-3 text-center">
              <p className="text-[11px] text-gray-300 font-medium">Algorithm Core</p>
              <p className="text-sm font-bold text-white">Python heapq PriorityQueue</p>
            </div>
            <div className="bg-white/10 backdrop-blur border border-white/20 rounded-2xl px-4 py-3 text-center">
              <p className="text-[11px] text-gray-300 font-medium">Heuristic Metric</p>
              <p className="text-sm font-bold text-gold">Haversine Distance (km)</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Controls & Map Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form Panel: 5 Columns */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white p-6 sm:p-7 rounded-3xl shadow-sm border border-gray-100 space-y-5">
            <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-forest-800" />
                Plan Optimal Agricultural Journey
              </span>
              <span className="text-xs text-gray-500 font-normal">Real Road Graph</span>
            </h2>

            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCalculateRoute} className="space-y-4">
              
              {/* Starting Village */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-green-600" />
                  Starting Point (Village / Farmland)
                </label>
                <select
                  value={selectedVillage}
                  onChange={(e) => setSelectedVillage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  disabled={fetchingData}
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.district})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-gray-500 mt-1">
                  {villages.find(v => v.id === selectedVillage)?.details}
                </p>
              </div>

              {/* Service Category Filter Pills */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Filter Destination Facility Type
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => {
                    const CatIcon = cat.icon;
                    const isActive = activeCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setActiveCategory(cat.id);
                          const matching = cat.id === 'all' ? services : services.filter(s => s.type === cat.id);
                          if (matching.length > 0 && !matching.some(m => m.id === selectedDestination)) {
                            setSelectedDestination(matching[0].id);
                          }
                        }}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                          isActive
                            ? 'bg-forest-800 text-white shadow-xs'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        <CatIcon className="w-3 h-3" />
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Target Destination */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <RouteIcon className="w-3.5 h-3.5 text-red-600" />
                  Target Destination Facility
                </label>
                <select
                  value={selectedDestination}
                  onChange={(e) => setSelectedDestination(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs font-medium focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  disabled={fetchingData}
                >
                  {filteredServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — [{s.category}]
                    </option>
                  ))}
                </select>
                {selectedDestination && (
                  <div className="mt-2 p-2.5 rounded-xl bg-forest-50/70 border border-forest-100 text-[11px] text-gray-700 space-y-1">
                    {(() => {
                      const dest = services.find(s => s.id === selectedDestination);
                      if (!dest) return null;
                      return (
                        <>
                          <p className="font-semibold text-forest-900">{dest.services}</p>
                          <p className="text-gray-500">Contact: {dest.contact} | Hours: {dest.timings}</p>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>

              {/* Optimization Mode */}
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  A* Optimization Metric
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setOptimizationMode('distance')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      optimizationMode === 'distance'
                        ? 'border-forest-800 bg-forest-50 text-forest-900 shadow-xs ring-1 ring-forest-800'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <TrendingDown className="w-3.5 h-3.5 text-leaf-dark" />
                    <span>Shortest Distance (km)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOptimizationMode('time')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      optimizationMode === 'time'
                        ? 'border-forest-800 bg-forest-50 text-forest-900 shadow-xs ring-1 ring-forest-800'
                        : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-leaf-dark" />
                    <span>Fastest Travel Time (mins)</span>
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || fetchingData}
                className="w-full py-3.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md shadow-forest-800/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Executing A* Search in Python Backend...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-gold" />
                    <span>Find Optimal Route via A* Algorithm</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Previous Route Searches */}
          {history.length > 0 && (
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                Recent Route History
              </h3>
              <div className="space-y-2">
                {history.slice(0, 4).map((h) => (
                  <div key={h.id} className="p-2.5 rounded-xl bg-gray-50 text-xs border border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-800">{h.start_location} → {h.destination_location}</p>
                      <p className="text-[10px] text-gray-500">{h.facility_type} • {h.optimization_mode} mode</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-forest-900">{h.total_distance_km} km</p>
                      <p className="text-[10px] text-gray-500">{h.total_time_mins} mins</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Map & Results Panel: 7 Columns */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Leaflet OpenStreetMap Container */}
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-forest-50/50">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-forest-800" />
                <span className="text-xs font-bold text-forest-950">
                  Interactive OpenStreetMap Road Network Visualization
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-gray-600">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-green-600 inline-block" /> Start (A)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> Destination (B)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Waypoints
                </span>
              </div>
            </div>

            <div className="h-[420px] w-full relative z-0">
              <MapContainer
                center={defaultCenter}
                zoom={10}
                scrollWheelZoom={true}
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Auto Bounds Re-center */}
                {routeResult?.path_nodes && (
                  <MapAutoBounds pathNodes={routeResult.path_nodes} />
                )}

                {/* Draw Route Polyline */}
                {polylineCoords.length > 0 && (
                  <Polyline
                    positions={polylineCoords}
                    pathOptions={{ color: '#16a34a', weight: 6, opacity: 0.85, dashArray: optimizationMode === 'time' ? '8, 8' : undefined }}
                  />
                )}

                {/* Render All Agricultural Facilities on Map */}
                {services.map((s) => {
                  const isDestination = routeResult?.destination_node?.name === s.name;
                  return (
                    <Marker
                      key={s.id}
                      position={[s.lat, s.lon]}
                      icon={isDestination ? destIcon : intermediateIcon}
                    >
                      <Popup>
                        <div className="p-1 space-y-1">
                          <p className="font-bold text-xs text-forest-900">{s.name}</p>
                          <p className="text-[11px] text-gray-600"><strong>Category:</strong> {s.category}</p>
                          <p className="text-[11px] text-gray-600"><strong>District:</strong> {s.district}</p>
                          <p className="text-[10px] text-gray-500">{s.details}</p>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}

                {/* Render Starting Villages on Map */}
                {villages.map((v) => {
                  const isStart = routeResult?.start_node?.name === v.name;
                  return (
                    <Marker
                      key={v.id}
                      position={[v.lat, v.lon]}
                      icon={isStart ? startIcon : intermediateIcon}
                    >
                      <Popup>
                        <div className="p-1 space-y-1">
                          <p className="font-bold text-xs text-green-700">{v.name}</p>
                          <p className="text-[11px] text-gray-600"><strong>District:</strong> {v.district}</p>
                          <p className="text-[10px] text-gray-500">{v.details}</p>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>
          </div>

          {/* 3. A* Search Algorithm Results Telemetry */}
          {routeResult && (
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-sm border border-gray-100 space-y-6">
              
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-leaf-dark uppercase tracking-wider">
                    <CheckCircle2 className="w-4 h-4 text-leaf" />
                    <span>Optimal Path Solved via A* Search</span>
                  </div>
                  <h3 className="text-xl font-extrabold text-forest-950 mt-1">
                    {routeResult.start_node?.name} → {routeResult.destination_node?.name}
                  </h3>
                </div>
                <div className="px-3 py-1 rounded-xl bg-forest-50 border border-forest-200 text-xs font-bold text-forest-800">
                  Mode: {routeResult.optimization === 'distance' ? 'Shortest Distance' : 'Fastest Time'}
                </div>
              </div>

              {/* Quantitative Metrics Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-forest-50/80 border border-forest-100 text-center">
                  <p className="text-[11px] text-gray-600 font-semibold uppercase">Total Distance</p>
                  <p className="text-2xl font-black text-forest-900 mt-0.5">{routeResult.total_distance_km} <span className="text-sm font-bold text-gray-500">km</span></p>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-100 text-center">
                  <p className="text-[11px] text-gray-600 font-semibold uppercase">Estimated Time</p>
                  <p className="text-2xl font-black text-amber-900 mt-0.5">{routeResult.total_time_mins} <span className="text-sm font-bold text-gray-500">min</span></p>
                </div>
                <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-100 text-center">
                  <p className="text-[11px] text-gray-600 font-semibold uppercase">Fuel Consumed</p>
                  <p className="text-2xl font-black text-blue-900 mt-0.5">{routeResult.estimated_fuel_liters} <span className="text-sm font-bold text-gray-500">L</span></p>
                </div>
                <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-100 text-center">
                  <p className="text-[11px] text-gray-600 font-semibold uppercase">Haulage Cost</p>
                  <p className="text-2xl font-black text-purple-900 mt-0.5">₹{routeResult.estimated_transport_cost_inr}</p>
                </div>
              </div>

              {/* Algorithm Execution Telemetry Box */}
              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2 text-xs">
                <div className="flex items-center justify-between font-bold text-gray-800">
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-gold-dark" />
                    A* Search Algorithm Execution Log:
                  </span>
                  <span className="text-gray-500">Formula: f(n) = g(n) + h(n)</span>
                </div>
                <p className="text-gray-600 leading-relaxed text-[11px]">
                  Nodes explored by priority queue: <strong>{routeResult.explored_nodes_count}</strong> out of <strong>{routeResult.total_graph_nodes}</strong> total graph nodes. Admissible Haversine heuristic guaranteed optimal shortest-path exploration without exhaustive brute-force search.
                </p>
              </div>

              {/* Waypoints / Turn-by-Turn Path List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Turn-by-Turn Route Segments
                </h4>
                <div className="space-y-2">
                  {routeResult.legs?.map((leg, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-forest-50/50 border border-forest-100 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-forest-800 text-white font-bold flex items-center justify-center text-[10px] shrink-0">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-bold text-forest-900">{leg.road_name}</p>
                          <p className="text-[10px] text-gray-500">Designated speed: {leg.speed_kmh} km/h</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-800">{leg.distance_km} km</p>
                        <p className="text-[10px] text-gray-500">{leg.time_mins} mins</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
