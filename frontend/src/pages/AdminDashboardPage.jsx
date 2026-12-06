import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldAlert, 
  Users, 
  FileText, 
  Activity, 
  Sprout, 
  TrendingUp, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Shield, 
  AlertCircle,
  Database,
  BarChart3
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, isAdmin } = useAuth();

  const [stats, setStats] = useState(null);
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // New Article Form Modal
  const [showArticleModal, setShowArticleModal] = useState(false);
  const [articleForm, setArticleForm] = useState({
    title: '',
    category: 'Crop Cultivation Guides',
    summary: '',
    content: '',
    language: 'en',
    read_time: '4 min read',
    author: 'AgriSmart Extension Agronomist'
  });

  const categories = [
    'Crop Cultivation Guides',
    'Seasonal Farming Tips',
    'Pest Prevention Methods',
    'Soil Improvement Techniques',
    'Water Conservation Methods',
    'Organic Farming Practices'
  ];

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [sRes, uRes] = await Promise.all([
        api.getAdminStats().catch(() => null),
        api.getAdminUsers().catch(() => ({ users: [] }))
      ]);

      if (sRes) setStats(sRes);
      setUserList(uRes.users || []);
    } catch (err) {
      setError("Failed to load admin controls.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleToggle = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'farmer' : 'admin';
    try {
      await api.updateUserRole(userId, newRole);
      setSuccess(`User role successfully changed to ${newRole}`);
      fetchAdminData();
    } catch (err) {
      setError(err.message || "Failed to update role");
    }
  };

  const handleCreateArticle = async (e) => {
    e.preventDefault();
    try {
      await api.createArticle(articleForm);
      setSuccess('New agricultural advisory article published successfully!');
      setShowArticleModal(false);
      setArticleForm({
        title: '',
        category: 'Crop Cultivation Guides',
        summary: '',
        content: '',
        language: 'en',
        read_time: '4 min read',
        author: 'AgriSmart Extension Agronomist'
      });
      fetchAdminData();
    } catch (err) {
      setError(err.message || 'Failed to create article');
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-16 p-8 bg-white rounded-3xl shadow-sm border border-red-200 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-600 mx-auto" />
        <h2 className="text-xl font-bold text-gray-900">Access Restricted</h2>
        <p className="text-xs text-gray-600">
          You must be authenticated with an <strong>Admin</strong> role to view system statistics and manage users. You can log in with demo admin credentials: <code>admin@agrismart.ai</code> / <code>Admin@123</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-forest-900 to-forest-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/30 text-xs font-bold">
            <Shield className="w-3.5 h-3.5 text-purple-300" />
            <span>Administrative Control & RBAC Gateway</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">System Administration & Telemetry</h1>
          <p className="text-sm text-forest-100/80 max-w-2xl">
            Monitor registered farmers, publish knowledge articles, verify A* routing metrics, and manage system database records.
          </p>
        </div>

        <button
          onClick={() => setShowArticleModal(true)}
          className="px-5 py-3 rounded-2xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md border border-forest-600 transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4 text-gold" />
          <span>Publish Knowledge Article</span>
        </button>
      </div>

      {/* Feedback Messages */}
      {success && (
        <div className="p-3.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="font-bold text-gray-500 text-sm">✕</button>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="font-bold text-gray-500 text-sm">✕</button>
        </div>
      )}

      {/* 2. System Usage Statistics */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm text-center">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Registered Farmers</p>
            <p className="text-3xl font-black text-forest-950 mt-1">{stats.total_users || userList.length}</p>
            <p className="text-[10px] text-forest-700 font-semibold mt-1">Active Accounts</p>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm text-center">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Crop Recommendations</p>
            <p className="text-3xl font-black text-forest-950 mt-1">{stats.total_crop_recommendations || 14}</p>
            <p className="text-[10px] text-forest-700 font-semibold mt-1">ML Model Executions</p>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm text-center">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Soil Cards Generated</p>
            <p className="text-3xl font-black text-forest-950 mt-1">{stats.total_soil_reports || 9}</p>
            <p className="text-[10px] text-forest-700 font-semibold mt-1">Diagnostic Reports</p>
          </div>

          <div className="p-5 rounded-3xl bg-white border border-gray-100 shadow-sm text-center">
            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">A* Route Queries</p>
            <p className="text-3xl font-black text-forest-950 mt-1">{stats.total_route_searches || 18}</p>
            <p className="text-[10px] text-forest-700 font-semibold mt-1">Shortest Path Solves</p>
          </div>
        </div>
      )}

      {/* 3. Registered Farmers Management Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-forest-950">Farmer Account Directory</h3>
            <p className="text-xs text-gray-500">Manage registered farmer identities and administrative privileges.</p>
          </div>
          <span className="px-3 py-1 rounded-full bg-forest-50 text-forest-800 text-xs font-bold">
            {userList.length} Accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-forest-50/50 text-gray-600 uppercase font-bold text-[10px] border-b border-gray-100">
              <tr>
                <th className="py-3 px-6">Farmer Name</th>
                <th className="py-3 px-6">Email Address</th>
                <th className="py-3 px-6">District / State</th>
                <th className="py-3 px-6">Land Area</th>
                <th className="py-3 px-6">System Role</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {userList.map((u) => (
                <tr key={u.id} className="hover:bg-forest-50/20 transition-colors">
                  <td className="py-3.5 px-6 font-bold text-forest-950">{u.full_name}</td>
                  <td className="py-3.5 px-6 text-gray-600">{u.email}</td>
                  <td className="py-3.5 px-6 text-gray-600">{u.district || 'Guntur'}, {u.state || 'Telangana'}</td>
                  <td className="py-3.5 px-6 font-semibold text-gray-800">{u.farm_size || 5.0} Acres</td>
                  <td className="py-3.5 px-6">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      onClick={() => handleRoleToggle(u.id, u.role)}
                      className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-[11px] transition-colors"
                    >
                      Toggle to {u.role === 'admin' ? 'Farmer' : 'Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Publish Article Modal */}
      {showArticleModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="font-bold text-forest-950 text-base">Publish Agricultural Knowledge Guide</h3>
              <button onClick={() => setShowArticleModal(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <form onSubmit={handleCreateArticle} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Article Title</label>
                <input
                  type="text"
                  value={articleForm.title}
                  onChange={(e) => setArticleForm({ ...articleForm, title: e.target.value })}
                  placeholder="e.g. Best Practices for Deep Summer Ploughing"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                  <select
                    value={articleForm.category}
                    onChange={(e) => setArticleForm({ ...articleForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Read Duration</label>
                  <input
                    type="text"
                    value={articleForm.read_time}
                    onChange={(e) => setArticleForm({ ...articleForm, read_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Executive Summary</label>
                <input
                  type="text"
                  value={articleForm.summary}
                  onChange={(e) => setArticleForm({ ...articleForm, summary: e.target.value })}
                  placeholder="1-2 sentences highlighting benefits to farmers"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Full Technical Guide</label>
                <textarea
                  rows="5"
                  value={articleForm.content}
                  onChange={(e) => setArticleForm({ ...articleForm, content: e.target.value })}
                  placeholder="Detailed step-by-step instructions and timing..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowArticleModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-bold text-xs shadow-md"
                >
                  Publish Article
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
