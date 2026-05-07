import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LayoutDashboard, BadgeInfo, CheckSquare, Users, LogOut, Activity, X, Menu,
  FileText, Plus, Search, Edit2, Trash2, FolderOpen, Building2, Receipt,
  Calendar, DollarSign, Tag
, Server, LineChart } from 'lucide-react';
import { getProjects, createProject, updateProject, deleteProject, getClients } from '../services/api';
import Loader from '../components/Loader';

const STATUS_COLORS = {
  'planning': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'in-progress': 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  'completed': 'bg-green-500/10 text-green-400 border-green-500/20',
  'on-hold': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  'cancelled': 'bg-red-500/10 text-red-400 border-red-500/20',
};

const EMPTY_FORM = {
  name: '', description: '', client: '', status: 'planning',
  budget: '', startDate: '', endDate: '', technologies: '', notes: ''
};

const AdminProjects = () => {
  const [searchParams] = useSearchParams();
  const preselectedClientId = searchParams.get('clientId') || '';

  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClient, setFilterClient] = useState(preselectedClientId);
  const [filterStatus, setFilterStatus] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM, client: preselectedClientId });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [projRes, clientRes] = await Promise.all([getProjects(), getClients()]);
      setProjects(projRes.data);
      setClients(clientRes.data);
    } catch (err) {
      console.error('Failed to load data', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const openCreate = () => {
    setEditingProject(null);
    setFormData({ ...EMPTY_FORM, client: filterClient || '' });
    setIsModalOpen(true);
  };

  const openEdit = (proj) => {
    setEditingProject(proj);
    setFormData({
      name: proj.name,
      description: proj.description || '',
      client: proj.client?._id || proj.client,
      status: proj.status,
      budget: proj.budget || '',
      startDate: proj.startDate ? proj.startDate.split('T')[0] : '',
      endDate: proj.endDate ? proj.endDate.split('T')[0] : '',
      technologies: (proj.technologies || []).join(', '),
      notes: proj.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      budget: formData.budget ? Number(formData.budget) : 0,
      technologies: formData.technologies ? formData.technologies.split(',').map(t => t.trim()).filter(Boolean) : [],
    };
    try {
      if (editingProject) {
        await updateProject(editingProject._id, payload);
      } else {
        await createProject(payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.msg || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProject(id);
      setDeleteConfirm(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.msg || 'Delete failed');
    }
  };

  const filtered = projects.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.client?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchClient = filterClient ? (p.client?._id === filterClient || p.client === filterClient) : true;
    const matchStatus = filterStatus ? p.status === filterStatus : true;
    return matchSearch && matchClient && matchStatus;
  });

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100 font-sans">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`w-64 bg-gray-900 border-r border-gray-800 flex flex-col p-6 fixed h-full z-40 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center"><Activity size={20} className="text-white" /></div>
            <h1 className="text-xl font-bold text-white tracking-wide">TaskFlow</h1>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400"><X size={24} /></button>
        </div>
        <ul className="space-y-2 flex-1">
          <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><LayoutDashboard size={20} /><span className="font-medium text-sm">Dashboard</span></Link>
          <Link to="/admin/analytics" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><LineChart size={20} /><span className="font-medium text-sm">Analytics</span></Link>
          <Link to="/admin/tasks" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><CheckSquare size={20} /><span className="font-medium text-sm">Tasks</span></Link>
          <Link to="/admin/employees" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Users size={20} /><span className="font-medium text-sm">Employees</span></Link>
          <Link to="/admin/employee-profiles" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><BadgeInfo size={20} /><span className="font-medium text-sm">Profiles</span></Link>
          <Link to="/admin/documentation" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FileText size={20} /><span className="font-medium text-sm">Documentation</span></Link>
          <Link to="/admin/clients" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Building2 size={20} /><span className="font-medium text-sm">Clients</span></Link>
          <Link to="/admin/projects" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 cursor-pointer"><FolderOpen size={20} /><span className="font-medium text-sm">Projects</span></Link>
          <Link to="/admin/invoices" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Receipt size={20} /><span className="font-medium text-sm">Invoices</span></Link>
          <Link to="/admin/services" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Server size={20} /><span className="font-medium text-sm">Services</span></Link>
        </ul>
        <div className="bg-gray-800 p-4 rounded-xl mt-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold">A</div>
            <div><p className="text-sm font-semibold text-white">Admin</p><p className="text-xs text-indigo-400">Super Admin</p></div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm w-full transition-colors"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 lg:ml-64 p-4 md:p-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-gray-800 rounded-lg"><Menu size={24} /></button>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">Projects</h2>
              <p className="text-gray-400 text-sm mt-1">{filtered.length} of {projects.length} projects</p>
            </div>
          </div>
          <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20">
            <Plus size={18} /> New Project
          </button>
        </header>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search projects..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:border-indigo-500 outline-none" />
          </div>
          <select value={filterClient} onChange={e => setFilterClient(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:border-indigo-500 outline-none">
            <option value="">All Clients</option>
            {clients.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:border-indigo-500 outline-none">
            <option value="">All Statuses</option>
            <option value="planning">Planning</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="on-hold">On Hold</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {['planning', 'in-progress', 'completed', 'on-hold', 'cancelled'].map(s => {
            const accentColorMap = {
              'planning': 'bg-blue-500',
              'in-progress': 'bg-indigo-500',
              'completed': 'bg-green-500',
              'on-hold': 'bg-amber-500',
              'cancelled': 'bg-red-500'
            };
            return (
              <div key={s} className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-1 ${accentColorMap[s]}`} />
                <h3 className="text-3xl font-bold text-white mb-1">{projects.filter(p => p.status === s).length}</h3>
                <p className="text-gray-400 text-sm capitalize">{s.replace('-', ' ')}</p>
              </div>
            );
          })}
        </div>

        {/* Project Cards */}
        {loading ? (
          <div className="flex justify-center items-center py-32"><Loader /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <FolderOpen size={32} className="text-gray-600" />
            </div>
            <p className="text-gray-500">No projects found. Create your first project!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map(proj => (
              <div key={proj._id} className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 flex flex-col group hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-white text-lg leading-tight">{proj.name}</h3>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_COLORS[proj.status]} ml-2 flex-shrink-0`}>
                    {proj.status.replace('-', ' ')}
                  </span>
                </div>
                {proj.description && <p className="text-gray-400 text-sm mb-4 line-clamp-2">{proj.description}</p>}
                <div className="space-y-2 text-sm text-gray-400 mb-4">
                  <div className="flex items-center gap-2">
                    <Building2 size={14} className="text-gray-500 flex-shrink-0" />
                    <span className="text-indigo-400 font-medium">{proj.client?.company || proj.client?.name || 'Unknown Client'}</span>
                  </div>
                  {proj.budget > 0 && (
                    <div className="flex items-center gap-2">
                      <DollarSign size={14} className="text-gray-500" />
                      <span>₹{Number(proj.budget).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  {(proj.startDate || proj.endDate) && (
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-gray-500" />
                      <span>
                        {proj.startDate ? new Date(proj.startDate).toLocaleDateString('en-IN') : '—'}
                        {' → '}
                        {proj.endDate ? new Date(proj.endDate).toLocaleDateString('en-IN') : '—'}
                      </span>
                    </div>
                  )}
                </div>
                {proj.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {proj.technologies.map((tech, i) => (
                      <span key={i} className="flex items-center gap-1 px-2 py-0.5 bg-gray-700 text-gray-300 rounded-full text-xs">
                        <Tag size={10} />{tech}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 mt-auto pt-4 border-t border-gray-700">
                  <button onClick={() => openEdit(proj)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-gray-700 hover:bg-indigo-600 text-gray-300 hover:text-white text-sm transition-all">
                    <Edit2 size={14} /> Edit
                  </button>
                  <Link
                    to={`/admin/invoices?projectId=${proj._id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-gray-700 hover:bg-indigo-600 text-gray-300 hover:text-white text-sm transition-all"
                  >
                    <Receipt size={14} /> Invoice
                  </Link>
                  <button onClick={() => setDeleteConfirm(proj)} className="px-3 py-2 rounded-lg bg-gray-700 hover:bg-red-600/20 text-gray-300 hover:text-red-400 text-sm transition-all">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 rounded-2xl w-full max-w-lg border border-gray-700 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center sticky top-0 bg-gray-800 z-10">
              <h3 className="text-xl font-bold text-white">{editingProject ? 'Edit Project' : 'New Project'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-gray-400 text-sm mb-1">Project Name *</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-1">Client *</label>
                <select required value={formData.client} onChange={e => setFormData({ ...formData, client: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none">
                  <option value="">Select Client</option>
                  {clients.map(c => <option key={c._id} value={c._id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-1">Description</label>
                <textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none h-20 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Status</label>
                  <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none">
                    <option value="planning">Planning</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="on-hold">On Hold</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Budget (₹)</label>
                  <input type="number" min="0" value={formData.budget} onChange={e => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Start Date</label>
                  <input type="date" value={formData.startDate} onChange={e => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">End Date</label>
                  <input type="date" value={formData.endDate} onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-1">Technologies (comma-separated)</label>
                <input type="text" placeholder="React, Node.js, MongoDB" value={formData.technologies} onChange={e => setFormData({ ...formData, technologies: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-gray-400 text-sm mb-1">Notes</label>
                <textarea value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none h-20 resize-none" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl transition-all">
                {editingProject ? 'Save Changes' : 'Create Project'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Delete Project?</h3>
            <p className="text-gray-400 text-sm mb-6">Are you sure you want to delete <span className="text-white font-medium">{deleteConfirm.name}</span>?</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2.5 rounded-xl bg-gray-700 hover:bg-gray-600 text-white transition-all">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm._id)} className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProjects;
