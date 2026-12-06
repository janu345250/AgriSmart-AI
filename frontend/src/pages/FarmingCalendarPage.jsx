import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { api } from '../services/api';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  AlertCircle, 
  Sparkles, 
  Clock, 
  Filter,
  Check,
  CalendarCheck
} from 'lucide-react';

export default function FarmingCalendarPage() {
  const { t } = useLanguage();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all'); // all, pending, completed
  const [showAddModal, setShowAddModal] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  // New task form
  const [taskForm, setTaskForm] = useState({
    crop: 'Rice',
    title: '',
    description: '',
    task_category: 'general',
    priority: 'medium',
    due_date: new Date().toISOString().split('T')[0]
  });

  // Schedule generator form
  const [genForm, setGenForm] = useState({
    crop: 'rice',
    planting_date: new Date().toISOString().split('T')[0]
  });

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await api.getTasks(filterStatus === 'all' ? null : filterStatus);
      setTasks(res.tasks || []);
    } catch (err) {
      console.error("Fetch tasks error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filterStatus]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim()) return;

    try {
      await api.createTask(taskForm);
      setShowAddModal(false);
      setTaskForm({
        crop: 'Rice',
        title: '',
        description: '',
        task_category: 'general',
        priority: 'medium',
        due_date: new Date().toISOString().split('T')[0]
      });
      fetchTasks();
    } catch (err) {
      alert(err.message || 'Error creating task');
    }
  };

  const handleGenerateSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.generateCropSchedule(genForm);
      setShowGenerateModal(false);
      fetchTasks();
    } catch (err) {
      alert(err.message || 'Error generating schedule');
    }
  };

  const handleToggleStatus = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      await api.updateTask(task.id, { status: newStatus });
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
    } catch (err) {
      alert('Failed to update task status.');
    }
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm('Delete this farming task?')) return;
    try {
      await api.deleteTask(id);
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      alert('Failed to delete task.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-8 rounded-3xl bg-forest-900 text-white shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-gold uppercase tracking-wider">
            Smart Crop Task Management
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">{t('calTitle')}</h1>
          <p className="text-xs text-forest-200">{t('calSubtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowGenerateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-leaf text-forest-950 font-bold text-xs hover:bg-leaf-light transition-all shadow-sm flex items-center gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t('btnGenerateSchedule')}</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white font-bold text-xs border border-forest-600 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{t('btnAddTask')}</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-bold text-gray-700">{t('filterStatus')}:</span>
          <div className="flex gap-1 ml-2">
            {['all', 'pending', 'completed'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  filterStatus === st
                    ? 'bg-forest-800 text-white shadow-xs font-bold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <span className="text-xs text-gray-400 font-medium">
          Showing {tasks.length} tasks
        </span>
      </div>

      {/* Tasks List */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-forest-800 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      ) : tasks.length > 0 ? (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`p-5 rounded-2xl bg-white border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                task.status === 'completed' ? 'border-gray-100 bg-gray-50/50 opacity-70' : 'border-gray-200 shadow-xs hover:border-forest-300'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => handleToggleStatus(task)}
                  className="mt-0.5 text-gray-400 hover:text-leaf transition-colors"
                >
                  {task.status === 'completed' ? (
                    <CheckCircle2 className="w-5 h-5 text-leaf fill-leaf/20" />
                  ) : (
                    <Circle className="w-5 h-5 hover:text-forest-800" />
                  )}
                </button>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      task.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {task.priority} Priority
                    </span>
                    <span className="text-xs font-bold text-forest-800 bg-forest-50 px-2 py-0.5 rounded">
                      {task.crop || 'Farm'}
                    </span>
                    <span className="text-[10px] text-gray-400 uppercase font-semibold">
                      {task.task_category}
                    </span>
                  </div>
                  <h4 className={`text-sm font-bold text-gray-900 ${task.status === 'completed' ? 'line-through text-gray-500' : ''}`}>
                    {task.title}
                  </h4>
                  {task.description && (
                    <p className="text-xs text-gray-500">{task.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <span className="text-xs text-gray-500 flex items-center gap-1 font-medium bg-gray-50 px-2.5 py-1 rounded-lg">
                  <Clock className="w-3.5 h-3.5" />
                  {task.due_date}
                </span>
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Delete task"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center space-y-3 bg-white rounded-3xl border border-gray-100 p-8">
          <CalendarCheck className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-base font-bold text-gray-700">No farming tasks scheduled</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Click "Generate Smart Crop Schedule" to automatically create tasks from sowing to harvest or add custom tasks manually.
          </p>
        </div>
      )}

      {/* Modal 1: Create Custom Task */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 animate-in zoom-in-95">
            <h3 className="text-lg font-bold text-gray-900 border-b border-gray-100 pb-3">
              {t('btnAddTask')}
            </h3>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">{t('taskTitle')} *</label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  placeholder="e.g. Apply Basal Zinc Sulfate"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Crop</label>
                  <input
                    type="text"
                    value={taskForm.crop}
                    onChange={(e) => setTaskForm({ ...taskForm, crop: e.target.value })}
                    placeholder="e.g. Rice, Cotton"
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">{t('dueDate')} *</label>
                  <input
                    type="date"
                    required
                    value={taskForm.due_date}
                    onChange={(e) => setTaskForm({ ...taskForm, due_date: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">{t('taskCategory')}</label>
                  <select
                    value={taskForm.task_category}
                    onChange={(e) => setTaskForm({ ...taskForm, task_category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white"
                  >
                    <option value="general">General</option>
                    <option value="irrigation">Irrigation</option>
                    <option value="fertilizer">Fertilizer</option>
                    <option value="spray">Pesticide Spray</option>
                    <option value="harvest">Harvesting</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">{t('taskPriority')}</label>
                  <select
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                <textarea
                  value={taskForm.description}
                  onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                  placeholder="Optional details or chemical dosages"
                  rows={2}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-forest-800 text-white font-bold text-xs hover:bg-forest-900 shadow-sm"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Generate Smart Schedule */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-5 animate-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-leaf" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">{t('btnGenerateSchedule')}</h3>
                <p className="text-xs text-gray-500">Auto-creates 7-8 sequential agronomic tasks</p>
              </div>
            </div>

            <form onSubmit={handleGenerateSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">{t('selectCropForCal')}</label>
                <select
                  value={genForm.crop}
                  onChange={(e) => setGenForm({ ...genForm, crop: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none bg-white font-semibold"
                >
                  <option value="rice">Rice / Paddy (120-Day Cycle)</option>
                  <option value="maize">Maize / Corn (100-Day Cycle)</option>
                  <option value="cotton">Cotton (165-Day Cycle)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">{t('plantingDate')} *</label>
                <input
                  type="date"
                  required
                  value={genForm.planting_date}
                  onChange={(e) => setGenForm({ ...genForm, planting_date: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-forest-800 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-bold text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-forest-800 text-white font-bold text-xs hover:bg-forest-900 shadow-sm"
                >
                  Generate Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
