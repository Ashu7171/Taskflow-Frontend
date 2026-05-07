import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LayoutDashboard, BadgeInfo, CheckSquare, Users, LogOut, Activity, X, Menu,
  FileText, Plus, Search, Edit2, Trash2, FolderOpen, Building2, Receipt,
  Download, PlusCircle, MinusCircle, CheckCircle, AlertCircle
, Server, LineChart } from 'lucide-react';
import { getInvoices, createInvoice, updateInvoice, deleteInvoice, getProjects, getClients, downloadInvoicePDF } from '../services/api';
import Loader from '../components/Loader';

const STATUS_COLORS = {
  'draft': 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  'sent': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  'paid': 'bg-green-500/10 text-green-400 border-green-500/20',
  'overdue': 'bg-red-500/10 text-red-400 border-red-500/20',
  'cancelled': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
};

const EMPTY_INVOICE_ITEM = { description: '', quantity: 1, rate: 0, amount: 0 };
const EMPTY_FORM = {
  client: '', project: '', status: 'draft',
  items: [{ ...EMPTY_INVOICE_ITEM }],
  taxRate: 0, discount: 0, dueDate: '', notes: ''
};

const AdminInvoices = () => {
  const [searchParams] = useSearchParams();
  const preselectedProjectId = searchParams.get('projectId') || '';

  const [invoices, setInvoices] = useState([]);
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [formData, setFormData] = useState({ ...EMPTY_FORM, project: preselectedProjectId });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invRes, projRes, clientRes] = await Promise.all([
        getInvoices(), getProjects(), getClients()
      ]);
      setInvoices(invRes.data);
      setProjects(projRes.data);
      setClients(clientRes.data);

      if (preselectedProjectId && projRes.data) {
        const proj = projRes.data.find(p => p._id === preselectedProjectId);
        if (proj) {
          setFormData(prev => ({ ...prev, client: proj.client?._id || proj.client }));
        }
      }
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
    setEditingInvoice(null);
    setFormData({ ...EMPTY_FORM });
    setIsModalOpen(true);
  };

  const openEdit = (inv) => {
    setEditingInvoice(inv);
    setFormData({
      client: inv.client?._id || inv.client,
      project: inv.project?._id || inv.project,
      status: inv.status,
      items: inv.items && inv.items.length > 0 ? inv.items : [{ ...EMPTY_INVOICE_ITEM }],
      taxRate: inv.taxRate || 0,
      discount: inv.discount || 0,
      dueDate: inv.dueDate ? inv.dueDate.split('T')[0] : '',
      notes: inv.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = field === 'description' ? value : Number(value);
    newItems[index].amount = newItems[index].quantity * newItems[index].rate;
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({ ...formData, items: [...formData.items, { ...EMPTY_INVOICE_ITEM }] });
  };

  const removeItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems.length > 0 ? newItems : [{ ...EMPTY_INVOICE_ITEM }] });
  };

  const calculateTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + (item.amount || 0), 0);
    const taxAmount = (subtotal * (formData.taxRate || 0)) / 100;
    const total = subtotal + taxAmount - (formData.discount || 0);
    return { subtotal, taxAmount, total };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.client || !formData.project) {
      alert("Client and Project are required.");
      return;
    }
    
    // Clean up items (ensure valid numbers)
    const items = formData.items.map(item => ({
      description: item.description,
      quantity: Number(item.quantity) || 1,
      rate: Number(item.rate) || 0,
      amount: (Number(item.quantity) || 1) * (Number(item.rate) || 0)
    }));

    const payload = {
      ...formData,
      items,
      taxRate: Number(formData.taxRate) || 0,
      discount: Number(formData.discount) || 0,
    };

    try {
      if (editingInvoice) {
        await updateInvoice(editingInvoice._id, payload);
      } else {
        await createInvoice(payload);
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.response?.data?.msg || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteInvoice(id);
      setDeleteConfirm(null);
      loadData();
    } catch (err) {
      alert(err.response?.data?.msg || 'Delete failed');
    }
  };

  const handleDownload = async (id, invoiceNumber) => {
    try {
      const res = await downloadInvoicePDF(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert('Failed to download PDF');
    }
  };

  const handleClientChange = (e) => {
    const clientId = e.target.value;
    setFormData(prev => ({ ...prev, client: clientId, project: '' }));
  };

  const filteredProjectsForForm = projects.filter(p => 
    formData.client ? (p.client?._id === formData.client || p.client === formData.client) : true
  );

  const filtered = invoices.filter(inv => {
    const matchSearch = 
      inv.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.client?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.project?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = filterStatus ? inv.status === filterStatus : true;
    return matchSearch && matchStatus;
  });

  const totals = calculateTotals();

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
          <Link to="/admin/projects" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FolderOpen size={20} /><span className="font-medium text-sm">Projects</span></Link>
          <Link to="/admin/invoices" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 cursor-pointer"><Receipt size={20} /><span className="font-medium text-sm">Invoices</span></Link>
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

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 md:p-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-gray-800 rounded-lg"><Menu size={24} /></button>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">Invoices</h2>
              <p className="text-gray-400 text-sm mt-1">{filtered.length} total invoices</p>
            </div>
          </div>
          <button onClick={openCreate} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20">
            <Plus size={18} /> New Invoice
          </button>
        </header>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {['draft', 'sent', 'paid', 'overdue', 'cancelled'].map(s => {
            const accentColorMap = {
              'draft': 'bg-gray-500',
              'sent': 'bg-blue-500',
              'paid': 'bg-green-500',
              'overdue': 'bg-red-500',
              'cancelled': 'bg-amber-500'
            };
            return (
              <div key={s} className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-full h-1 ${accentColorMap[s]}`} />
                <h3 className="text-3xl font-bold text-white mb-1">{invoices.filter(i => i.status === s).length}</h3>
                <p className="text-gray-400 text-sm capitalize">{s}</p>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search by invoice number, client, or project..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:border-indigo-500 outline-none" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:border-indigo-500 outline-none w-full sm:w-48">
            <option value="">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="sent">Sent</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Invoices List */}
        {loading ? (
          <div className="flex justify-center items-center py-32"><Loader /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Receipt size={32} className="text-gray-600" />
            </div>
            <p className="text-gray-500">No invoices found. Create your first invoice!</p>
          </div>
        ) : (
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead>
                  <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-700 bg-gray-800/30">
                    <th className="p-4 font-medium">Invoice #</th>
                    <th className="p-4 font-medium">Client & Project</th>
                    <th className="p-4 font-medium">Amount</th>
                    <th className="p-4 font-medium">Status</th>
                    <th className="p-4 font-medium">Due Date</th>
                    <th className="p-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {filtered.map(inv => (
                    <tr key={inv._id} className="hover:bg-gray-700/30 transition-colors">
                      <td className="p-4">
                        <span className="text-white font-medium">{inv.invoiceNumber}</span>
                        <div className="text-xs text-gray-500 mt-1">
                          {new Date(inv.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-indigo-400 font-medium">{inv.client?.name || 'Unknown Client'}</div>
                        <div className="text-sm text-gray-400 mt-0.5">{inv.project?.name || 'Unknown Project'}</div>
                      </td>
                      <td className="p-4">
                        <span className="text-white font-semibold">₹{Number(inv.totalAmount).toLocaleString('en-IN')}</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_COLORS[inv.status]}`}>
                          {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5">
                          {inv.status === 'overdue' ? <AlertCircle size={14} className="text-red-400" /> : 
                           inv.status === 'paid' ? <CheckCircle size={14} className="text-green-400" /> : null}
                          <span className={`${inv.status === 'overdue' ? 'text-red-400' : 'text-gray-300'} text-sm`}>
                            {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <button onClick={() => handleDownload(inv._id, inv.invoiceNumber)} className="p-2 text-gray-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors" title="Download PDF">
                            <Download size={18} />
                          </button>
                          <button onClick={() => openEdit(inv)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-colors" title="Edit">
                            <Edit2 size={18} />
                          </button>
                          <button onClick={() => setDeleteConfirm(inv)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors" title="Delete">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 py-8">
          <div className="bg-gray-800 rounded-2xl w-full max-w-4xl border border-gray-700 shadow-2xl max-h-full flex flex-col">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-800 z-10 rounded-t-2xl flex-shrink-0">
              <h3 className="text-xl font-bold text-white">{editingInvoice ? 'Edit Invoice' : 'New Invoice'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <form id="invoiceForm" onSubmit={handleSubmit} className="space-y-6">
                {/* Header Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="lg:col-span-2">
                    <label className="block text-gray-400 text-sm mb-1">Client *</label>
                    <select required value={formData.client} onChange={handleClientChange}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none">
                      <option value="">Select Client</option>
                      {clients.map(c => <option key={c._id} value={c._id}>{c.name} {c.company ? `(${c.company})` : ''}</option>)}
                    </select>
                  </div>
                  <div className="lg:col-span-2">
                    <label className="block text-gray-400 text-sm mb-1">Project *</label>
                    <select required value={formData.project} onChange={e => setFormData({ ...formData, project: e.target.value })}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none"
                      disabled={!formData.client}>
                      <option value="">Select Project</option>
                      {filteredProjectsForForm.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Status</label>
                    <select value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none">
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="paid">Paid</option>
                      <option value="overdue">Overdue</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Due Date</label>
                    <input type="date" value={formData.dueDate} onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                </div>

                {/* Line Items */}
                <div className="mt-8 border border-gray-700 rounded-xl overflow-hidden">
                  <div className="bg-gray-800/80 p-4 border-b border-gray-700 flex justify-between items-center">
                    <h4 className="font-semibold text-white">Line Items</h4>
                  </div>
                  
                  <div className="p-4 space-y-4">
                    {/* Desktop Headers */}
                    <div className="hidden md:grid grid-cols-12 gap-4 text-xs font-medium text-gray-400 uppercase tracking-wider px-2">
                      <div className="col-span-6">Description</div>
                      <div className="col-span-2 text-right">Quantity</div>
                      <div className="col-span-2 text-right">Rate</div>
                      <div className="col-span-2 text-right">Amount</div>
                    </div>
                    
                    {formData.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-start bg-gray-800/30 p-3 md:p-0 rounded-xl md:bg-transparent md:border-none border border-gray-700">
                        <div className="col-span-1 md:col-span-6">
                          <label className="md:hidden text-xs text-gray-400 mb-1 block">Description</label>
                          <input required type="text" placeholder="Item description" value={item.description} onChange={e => handleItemChange(index, 'description', e.target.value)}
                            className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-indigo-500 outline-none text-sm" />
                        </div>
                        <div className="grid grid-cols-3 md:col-span-5 gap-3">
                          <div>
                            <label className="md:hidden text-xs text-gray-400 mb-1 block">Qty</label>
                            <input required type="number" min="0" step="0.01" placeholder="0" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)}
                              className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-indigo-500 outline-none text-sm text-right" />
                          </div>
                          <div>
                            <label className="md:hidden text-xs text-gray-400 mb-1 block">Rate (₹)</label>
                            <input required type="number" min="0" step="0.01" placeholder="0.00" value={item.rate} onChange={e => handleItemChange(index, 'rate', e.target.value)}
                              className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2 text-white focus:border-indigo-500 outline-none text-sm text-right" />
                          </div>
                          <div className="flex items-center justify-end">
                            <label className="md:hidden text-xs text-gray-400 mb-1 mr-2">Amount:</label>
                            <span className="text-white font-medium text-right block w-full pt-2">₹{(item.quantity * item.rate).toFixed(2)}</span>
                          </div>
                        </div>
                        <div className="col-span-1 flex justify-end md:justify-center pt-2 md:pt-1">
                          <button type="button" onClick={() => removeItem(index)} className="text-gray-500 hover:text-red-400 transition-colors" title="Remove Item">
                            <MinusCircle size={20} />
                          </button>
                        </div>
                      </div>
                    ))}
                    
                    <button type="button" onClick={addItem} className="flex items-center gap-2 text-indigo-400 hover:text-indigo-300 text-sm font-medium mt-2 transition-colors px-2">
                      <PlusCircle size={16} /> Add Item
                    </button>
                  </div>
                </div>

                {/* Totals & Notes */}
                <div className="flex flex-col md:flex-row gap-8 items-start">
                  <div className="w-full md:w-1/2">
                    <label className="block text-gray-400 text-sm mb-1">Notes</label>
                    <textarea value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} placeholder="Payment instructions, terms, or messages to client"
                      className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:border-indigo-500 outline-none h-32 resize-none" />
                  </div>
                  
                  <div className="w-full md:w-1/2 bg-gray-800/50 p-5 rounded-xl border border-gray-700 space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">Subtotal:</span>
                      <span className="text-white font-medium">₹{totals.subtotal.toFixed(2)}</span>
                    </div>
                    
                    <div className="flex justify-between items-center gap-4">
                      <span className="text-gray-400 text-sm whitespace-nowrap">Tax Rate (%):</span>
                      <input type="number" min="0" max="100" step="0.1" value={formData.taxRate} onChange={e => setFormData({ ...formData, taxRate: e.target.value })}
                        className="w-24 bg-gray-700 border border-gray-600 rounded-lg p-1.5 text-white focus:border-indigo-500 outline-none text-right text-sm" />
                    </div>
                    
                    <div className="flex justify-between items-center gap-4">
                      <span className="text-gray-400 text-sm whitespace-nowrap">Discount (₹):</span>
                      <input type="number" min="0" step="0.01" value={formData.discount} onChange={e => setFormData({ ...formData, discount: e.target.value })}
                        className="w-32 bg-gray-700 border border-gray-600 rounded-lg p-1.5 text-white focus:border-indigo-500 outline-none text-right text-sm" />
                    </div>
                    
                    <div className="border-t border-gray-700 pt-3 mt-3 flex justify-between items-center">
                      <span className="text-white font-bold text-lg">Total Amount:</span>
                      <span className="text-indigo-400 font-bold text-xl">₹{totals.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gray-700 bg-gray-800 z-10 rounded-b-2xl flex-shrink-0 flex justify-end gap-3">
              <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl bg-gray-700 hover:bg-gray-600 text-white font-medium transition-all">
                Cancel
              </button>
              <button type="submit" form="invoiceForm" className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-500/20">
                {editingInvoice ? 'Save Changes' : 'Create Invoice'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Delete Invoice?</h3>
            <p className="text-gray-400 text-sm mb-6">Are you sure you want to delete invoice <span className="text-white font-medium">{deleteConfirm.invoiceNumber}</span>?</p>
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

export default AdminInvoices;
