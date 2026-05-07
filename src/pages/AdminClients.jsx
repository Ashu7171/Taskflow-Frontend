import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, BadgeInfo, CheckSquare, Users, LogOut, Activity, X, Menu,
  FileText, Plus, Search, Edit2, Trash2, Building2, Mail, Phone, MapPin, FolderOpen, Receipt
, Server, LineChart } from 'lucide-react';
import { getClients, createClient, updateClient, deleteClient, getProjects, getInvoices } from '../services/api';
import Loader from '../components/Loader';

const EMPTY_FORM = { name: '', email: '', phone: '', company: '', address: '', status: 'active', notes: '' };

const AdminClients = () => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { loadClients(); }, []);

  const loadClients = async () => {
    setLoading(true);
    try {
      const res = await getClients();
      setClients(res.data);
    } catch (err) {
      console.error('Failed to load clients', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const openCreate = () => {
    setEditingClient(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      phone: client.phone || '',
      company: client.company || '',
      address: client.address || '',
      status: client.status,
      notes: client.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingClient) {
        await updateClient(editingClient._id, formData);
      } else {
        await createClient(formData);
      }
      setIsModalOpen(false);
      loadClients();
    } catch (err) {
      alert(err.response?.data?.msg || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteClient(id);
      setDeleteConfirm(null);
      loadClients();
    } catch (err) {
      alert(err.response?.data?.msg || 'Delete failed');
    }
  };

  const filtered = clients.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.company || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeCount = clients.filter(c => c.status === 'active').length;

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
          <Link to="/admin/clients" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 cursor-pointer"><Building2 size={20} /><span className="font-medium text-sm">Clients</span></Link>
          <Link to="/admin/projects" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FolderOpen size={20} /><span className="font-medium text-sm">Projects</span></Link>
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
              <h2 className="text-xl md:text-2xl font-bold text-white">Clients</h2>
              <p className="text-gray-400 text-sm mt-1">{activeCount} active · {clients.length} total</p>
            </div>
          </div>
          <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20">
            <Plus size={18} /> Add Client
          </button>
        </header>

        {/* Search */}
        <div className="relative mb-6">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search clients by name, email, or company..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:border-indigo-500 outline-none"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Clients', value: clients.length, color: '#6366f1' },
            { label: 'Active', value: activeCount, color: '#10b981' },
            { label: 'Inactive', value: clients.length - activeCount, color: '#ef4444' },
            { label: 'This Month', value: clients.filter(c => new Date(c.createdAt).getMonth() === new Date().getMonth()).length, color: '#f59e0b' },
          ].map((s, i) => (
            <div key={i} className="bg-gray-800/50 border border-gray-700 p-5 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: s.color }} />
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-gray-400 text-xs mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Client Cards */}
        {loading ? (
          <div className="flex justify-center items-center py-32"><Loader /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Building2 size={32} className="text-gray-600" />
            </div>
            <p className="text-gray-500">{searchTerm ? 'No clients match your search.' : 'No clients yet. Add your first client!'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map(client => (
              <div key={client._id} className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 group hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                      {client.name[0].toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">{client.name}</h3>
                      {client.company && <p className="text-xs text-indigo-400">{client.company}</p>}
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${client.status === 'active' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {client.status}
                  </span>
                </div>
                <div className="space-y-2 text-sm text-gray-400">
                  <div className="flex items-center gap-2"><Mail size={14} className="text-gray-500 flex-shrink-0" /><span className="truncate">{client.email}</span></div>
                  {client.phone && <div className="flex items-center gap-2"><Phone size={14} className="text-gray-500" /><span>{client.phone}</span></div>}
                  {client.address && <div className="flex items-center gap-2"><MapPin size={14} className="text-gray-500 flex-shrink-0" /><span className="truncate">{client.address}</span></div>}
                </div>
                {client.notes && <p className="mt-3 text-xs text-gray-500 line-clamp-2 border-t border-gray-700 pt-3">{client.notes}</p>}
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-700">
                  <button onClick={() => openEdit(client)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-gray-700 hover:bg-indigo-600 text-gray-300 hover:text-white text-sm transition-all">
                    <Edit2 size={14} /> Edit
                  </button>
                  <Link to={`/admin/projects?clientId=${client._id}`} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-gray-700 hover:bg-indigo-600 text-gray-300 hover:text-white text-sm transition-all">
                    <FolderOpen size={14} /> Projects
                  </Link>
                  <button onClick={() => setDeleteConfirm(client)} className="px-3 py-2 rounded-lg bg-gray-700 hover:bg-red-600/20 text-gray-300 hover:text-red-400 text-sm transition-all">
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
              <h3 className="text-xl font-bold text-white">{editingClient ? 'Edit Client' : 'Add New Client'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-gray-400 text-sm mb-1">Client Name *</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Email *</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Phone</label>
                  <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Company</label>
                  <input type="text" value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Status</label>
                  <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-gray-400 text-sm mb-1">Address</label>
                  <input type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-gray-400 text-sm mb-1">Notes</label>
                  <textarea value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none h-20 resize-none" />
                </div>
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl mt-2 transition-all">
                {editingClient ? 'Save Changes' : 'Add Client'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Delete Client?</h3>
            <p className="text-gray-400 text-sm mb-6">Are you sure you want to delete <span className="text-white font-medium">{deleteConfirm.name}</span>? This action cannot be undone.</p>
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

export default AdminClients;
