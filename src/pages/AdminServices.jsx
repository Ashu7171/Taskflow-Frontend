import React, { useState, useEffect } from 'react';
import { Server, LayoutDashboard, CheckSquare, Users, Activity, Menu, X, BadgeInfo, Building2, FolderOpen, Receipt, FileText, Plus, Edit, Trash2 , LogOut, Search, LineChart } from 'lucide-react';
import { getServices, createService, updateService, deleteService, getClients } from '../services/api';
import { Link } from 'react-router-dom';

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [clients, setClients] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    client: '',
    status: 'active',
    price: '',
    startDate: '',
    endDate: '',
    notes: ''
  });
  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [servicesRes, clientsRes] = await Promise.all([getServices(), getClients()]);
      setServices(servicesRes.data);
      setClients(clientsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenModal = (service = null) => {
    if (service) {
      setEditId(service._id);
      setFormData({
        name: service.name,
        description: service.description || '',
        client: service.client?._id || '',
        status: service.status,
        price: service.price || '',
        startDate: service.startDate ? service.startDate.split('T')[0] : '',
        endDate: service.endDate ? service.endDate.split('T')[0] : '',
        notes: service.notes || ''
      });
    } else {
      setEditId(null);
      setFormData({
        name: '',
        description: '',
        client: '',
        status: 'active',
        price: '',
        startDate: '',
        endDate: '',
        notes: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.client) {
      alert("Please select a client");
      return;
    }
    try {
      if (editId) {
        await updateService(editId, formData);
      } else {
        await createService(formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Failed to save service');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await deleteService(id);
        fetchData();
      } catch (err) {
        console.error(err);
        alert('Failed to delete service');
      }
    }
  };
  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const stats = {
    total: services.length,
    active: services.filter(s => s.status === 'active').length,
    inactive: services.filter(s => s.status === 'inactive').length,
    suspended: services.filter(s => s.status === 'suspended').length
  };

  const filteredServices = services.filter(service => 
    service.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (service.client?.name && service.client.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );


  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100 font-sans">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      
      {/* Sidebar */}
      <aside className={`w-64 bg-gray-900 border-r border-gray-800 flex flex-col p-6 fixed h-full z-40 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Activity size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-white">TaskFlow</h1>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400"><X size={24} /></button>
        </div>
        <ul className="space-y-2 flex-1 overflow-y-auto">
          <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><LayoutDashboard size={20} /><span className="font-medium text-sm">Dashboard</span></Link>
          <Link to="/admin/analytics" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><LineChart size={20} /><span className="font-medium text-sm">Analytics</span></Link>
          <Link to="/admin/tasks" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><CheckSquare size={20} /><span className="font-medium text-sm">Tasks</span></Link>
          <Link to="/admin/employees" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Users size={20} /><span className="font-medium text-sm">Employees</span></Link>
          <Link to="/admin/employee-profiles" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-all"><BadgeInfo size={20} /><span className="font-medium text-sm">Profiles</span></Link>
          <Link to="/admin/documentation" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FileText size={20} /><span className="font-medium text-sm">Documentation</span></Link>
          <Link to="/admin/clients" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Building2 size={20} /><span className="font-medium text-sm">Clients</span></Link>
          <Link to="/admin/projects" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FolderOpen size={20} /><span className="font-medium text-sm">Projects</span></Link>
          <Link to="/admin/invoices" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Receipt size={20} /><span className="font-medium text-sm">Invoices</span></Link>
          <Link to="/admin/services" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 cursor-pointer transition-all"><Server size={20} /><span className="font-medium text-sm">Services</span></Link>
        </ul>
        <div className="bg-gray-800 p-4 rounded-xl mt-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold">A</div>
            <div><p className="text-sm font-semibold text-white">Admin</p><p className="text-xs text-indigo-400">Super Admin</p></div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm w-full transition-colors"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      <main className="flex-1 lg:ml-64 p-4 md:p-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-gray-800 rounded-lg"><Menu size={24} /></button>
            <h2 className="text-2xl font-bold text-white">Client Services</h2>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search services..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
            <button onClick={() => handleOpenModal()} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20 w-full sm:w-auto whitespace-nowrap">
              <Plus size={18} /> Add Service
            </button>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-indigo-500" /><h3 className="text-3xl font-bold text-white mb-1">{stats.total}</h3><p className="text-gray-400 text-sm">Total Services</p></div>
          <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-green-500" /><h3 className="text-3xl font-bold text-white mb-1">{stats.active}</h3><p className="text-gray-400 text-sm">Active</p></div>
          <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-gray-500" /><h3 className="text-3xl font-bold text-white mb-1">{stats.inactive}</h3><p className="text-gray-400 text-sm">Inactive</p></div>
          <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-red-500" /><h3 className="text-3xl font-bold text-white mb-1">{stats.suspended}</h3><p className="text-gray-400 text-sm">Suspended</p></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map(service => (
            <div key={service._id} className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 relative overflow-hidden group hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300">
              <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500" />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{service.name}</h3>
                  <p className="text-sm text-gray-400">{service.client?.name || 'Unknown Client'}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${
                  service.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                  service.status === 'suspended' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 
                  'bg-gray-500/10 text-gray-400 border-gray-500/20'
                }`}>{service.status.charAt(0).toUpperCase() + service.status.slice(1)}</span>
              </div>
              <p className="text-gray-300 text-sm mb-4 line-clamp-2 min-h-[40px]">{service.description || 'No description provided.'}</p>
              
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Price</span>
                  <span className="text-white font-medium">₹{service.price || 0}</span>
                </div>
                {service.startDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Start Date</span>
                    <span className="text-gray-300">{new Date(service.startDate).toLocaleDateString()}</span>
                  </div>
                )}
                {service.endDate && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Renewal Date</span>
                    <span className="text-gray-300">{new Date(service.endDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button onClick={() => handleOpenModal(service)} className="flex-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm font-medium">
                  <Edit size={16} /> Edit
                </button>
                <button onClick={() => handleDelete(service._id)} className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg transition-colors">
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
          
          {filteredServices.length === 0 && (
            <div className="col-span-full bg-gray-800/50 border border-gray-700 rounded-2xl p-12 text-center">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Server size={32} className="text-gray-600" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No services found</h3>
              <p className="text-gray-400 mb-6">Get started by adding a new service for your clients.</p>
              <button onClick={() => handleOpenModal()} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium inline-flex items-center gap-2 transition-all">
                <Plus size={18} /> Add Service
              </button>
            </div>
          )}
        </div>

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 rounded-2xl w-full max-w-2xl border border-gray-700 shadow-2xl max-h-[90vh] flex flex-col">
              <div className="p-6 border-b border-gray-700 flex justify-between items-center sticky top-0 bg-gray-800 z-10 rounded-t-2xl">
                <h3 className="text-xl font-bold text-white">{editId ? 'Edit Service' : 'Add New Service'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
              </div>
              
              <div className="p-6 overflow-y-auto">
                <form id="serviceForm" onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5 font-medium">Service Name *</label>
                      <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all" placeholder="e.g. Premium Hosting" />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5 font-medium">Client *</label>
                      <select required value={formData.client} onChange={e => setFormData({...formData, client: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all">
                        <option value="">Select a client</option>
                        {clients.map(c => <option key={c._id} value={c._id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-1.5 font-medium">Description</label>
                    <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all h-24 resize-none" placeholder="Service details..." />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5 font-medium">Status</label>
                      <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all">
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5 font-medium">Price (₹)</label>
                      <input type="number" min="0" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all" placeholder="0.00" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5 font-medium">Start Date</label>
                      <input type="date" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all" />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1.5 font-medium">Renewal/End Date</label>
                      <input type="date" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} className="w-full bg-gray-900 border border-gray-700 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all" />
                    </div>
                  </div>
                </form>
              </div>

              <div className="p-6 border-t border-gray-700 flex justify-end gap-3 sticky bottom-0 bg-gray-800 rounded-b-2xl">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl text-gray-300 hover:text-white hover:bg-gray-700 font-medium transition-colors">Cancel</button>
                <button type="submit" form="serviceForm" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl font-medium shadow-lg shadow-indigo-500/20 transition-all">{editId ? 'Update Service' : 'Add Service'}</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminServices;
