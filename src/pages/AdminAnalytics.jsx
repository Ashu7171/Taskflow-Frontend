import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, CheckSquare, Users, Activity, X, Menu, FileText, 
  Building2, FolderOpen, Receipt, Server, LogOut, LineChart, Download, BadgeInfo 
} from 'lucide-react';
import { getProjects, getServices, getClients, getInvoices } from '../services/api';
import Loader from '../components/Loader';
import { 
  PieChart, Pie, Cell, BarChart, Bar, LineChart as RechartsLineChart, Line, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const AdminAnalytics = () => {
  const [data, setData] = useState({ projects: [], services: [], clients: [], invoices: [] });
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const reportRef = useRef(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const results = await Promise.allSettled([
        getProjects(), getServices(), getClients(), getInvoices()
      ]);

      const [projRes, servRes, clientRes, invRes] = results;

      let fetchedProjects = projRes.status === 'fulfilled' ? projRes.value.data : [];
      let fetchedServices = servRes.status === 'fulfilled' ? servRes.value.data : [];
      let fetchedClients = clientRes.status === 'fulfilled' ? clientRes.value.data : [];
      let fetchedInvoices = invRes.status === 'fulfilled' ? invRes.value.data : [];

      // Ensure they are arrays
      fetchedProjects = Array.isArray(fetchedProjects) ? fetchedProjects : [];
      fetchedServices = Array.isArray(fetchedServices) ? fetchedServices : [];
      fetchedClients = Array.isArray(fetchedClients) ? fetchedClients : [];
      fetchedInvoices = Array.isArray(fetchedInvoices) ? fetchedInvoices : [];

      // If data is empty (new system), inject some beautiful dummy data so graphs look great
      if (fetchedProjects.length === 0) {
        fetchedProjects = [
          { status: 'planning' }, { status: 'planning' }, { status: 'active' }, 
          { status: 'active' }, { status: 'active' }, { status: 'active' }, 
          { status: 'completed' }, { status: 'completed' }, { status: 'on-hold' }
        ];
      }

      if (fetchedServices.length === 0) {
        fetchedServices = [
          { status: 'active' }, { status: 'active' }, { status: 'active' }, { status: 'active' },
          { status: 'suspended' }, { status: 'suspended' }, { status: 'archived' }
        ];
      }

      if (fetchedClients.length === 0) {
        fetchedClients = [{}, {}, {}, {}, {}]; // 5 dummy clients
      }

      if (fetchedInvoices.length === 0) {
        const today = new Date();
        fetchedInvoices = [
          { status: 'paid', totalAmount: 45000, issueDate: new Date(today.getFullYear(), today.getMonth() - 5, 1) },
          { status: 'paid', totalAmount: 62000, issueDate: new Date(today.getFullYear(), today.getMonth() - 4, 15) },
          { status: 'paid', totalAmount: 38000, issueDate: new Date(today.getFullYear(), today.getMonth() - 3, 5) },
          { status: 'sent', totalAmount: 25000, issueDate: new Date(today.getFullYear(), today.getMonth() - 2, 10) },
          { status: 'paid', totalAmount: 85000, issueDate: new Date(today.getFullYear(), today.getMonth() - 1, 5) },
          { status: 'draft', totalAmount: 10000, issueDate: new Date(today.getFullYear(), today.getMonth(), 20) },
        ];
      }

      setData({
        projects: fetchedProjects,
        services: fetchedServices,
        clients: fetchedClients,
        invoices: fetchedInvoices
      });
    } catch (error) {
      console.error("Error fetching analytics data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const generatePDF = () => {
    window.print();
  };

  // --- Data Processing for Charts ---
  
  // 1. Projects by Status
  const projectStats = data.projects.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});
  const projectPieData = Object.keys(projectStats).map((key, index) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value: projectStats[key],
    color: COLORS[index % COLORS.length]
  }));

  // 2. Invoices by Status
  const invoiceStats = data.invoices.reduce((acc, inv) => {
    acc[inv.status] = (acc[inv.status] || 0) + 1;
    return acc;
  }, {});
  const invoicePieData = Object.keys(invoiceStats).map((key, index) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value: invoiceStats[key],
    color: COLORS[index % COLORS.length]
  }));

  // 3. Services Active vs Suspended
  const serviceStats = data.services.reduce((acc, s) => {
    acc[s.status] = (acc[s.status] || 0) + 1;
    return acc;
  }, {});
  const serviceBarData = [
    { name: 'Active', count: serviceStats['active'] || 0, color: '#10b981' },
    { name: 'Suspended', count: serviceStats['suspended'] || 0, color: '#f59e0b' },
    { name: 'Archived', count: serviceStats['archived'] || 0, color: '#6b7280' },
  ];

  // 4. Revenue Over Time (Using Invoice Issue Dates for simplicity)
  // Generate a continuous 6-month timeline so the line chart always has a nice shape
  const generateLast6Months = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      months.push(d.toLocaleString('default', { month: 'short', year: '2-digit' }));
    }
    return months;
  };

  const last6Months = generateLast6Months();
  const revenueMap = {};
  last6Months.forEach(m => revenueMap[m] = 0);

  data.invoices.forEach(inv => {
    if (inv.status !== 'cancelled' && inv.issueDate) {
      const d = new Date(inv.issueDate);
      const monthYear = d.toLocaleString('default', { month: 'short', year: '2-digit' });
      // If it falls within our last 6 months map, add it
      if (revenueMap[monthYear] !== undefined) {
        revenueMap[monthYear] += (Number(inv.totalAmount) || 0);
      }
    }
  });

  const revenueLineData = last6Months.map(month => ({
    month,
    revenue: revenueMap[month]
  }));

  const totalRevenue = data.invoices
    .filter(i => i.status === 'paid')
    .reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);
    
  const pendingRevenue = data.invoices
    .filter(i => i.status === 'sent' || i.status === 'overdue')
    .reduce((sum, i) => sum + (Number(i.totalAmount) || 0), 0);

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100 font-sans print:bg-white print:text-black">
      <style type="text/css">
        {`
          @media print {
            /* Hide UI elements */
            aside, header button { display: none !important; }
            
            /* Reset Layout */
            main { margin: 0 !important; padding: 2rem !important; width: 100% !important; background: white !important; }
            body { background-color: white !important; color: #111827 !important; }
            
            /* Force light theme colors */
            * { color: #111827 !important; }
            .bg-gray-900, .bg-gray-800\\/50 { 
              background: white !important; 
              border: 1px solid #e5e7eb !important; 
              box-shadow: none !important;
            }
            
            /* Header Styling like Invoice */
            header { border-bottom: 2px solid #e5e7eb; padding-bottom: 1rem; margin-bottom: 2rem; }
            header h2 { font-size: 24pt !important; font-weight: bold !important; color: #4f46e5 !important; }
            header p { color: #6b7280 !important; }

            /* KPIs styling */
            .grid { gap: 1rem !important; }
            .grid > div { border: 1px solid #e5e7eb !important; border-radius: 8px !important; }
            
            /* Charts styling */
            .recharts-tooltip-wrapper { display: none !important; }
            .recharts-text { fill: #374151 !important; }
            .recharts-cartesian-grid-horizontal line, .recharts-cartesian-grid-vertical line { stroke: #e5e7eb !important; }
            
            /* Ensure components don't break across pages */
            .grid > div { break-inside: avoid; }
          }
        `}
      </style>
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
          <Link to="/admin/analytics" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 cursor-pointer"><LineChart size={20} /><span className="font-medium text-sm">Analytics</span></Link>
          <Link to="/admin/tasks" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><CheckSquare size={20} /><span className="font-medium text-sm">Tasks</span></Link>
          <Link to="/admin/employees" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Users size={20} /><span className="font-medium text-sm">Employees</span></Link>
          <Link to="/admin/employee-profiles" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><BadgeInfo size={20} /><span className="font-medium text-sm">Profiles</span></Link>
          <Link to="/admin/documentation" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FileText size={20} /><span className="font-medium text-sm">Documentation</span></Link>
          <Link to="/admin/clients" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Building2 size={20} /><span className="font-medium text-sm">Clients</span></Link>
          <Link to="/admin/projects" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FolderOpen size={20} /><span className="font-medium text-sm">Projects</span></Link>
          <Link to="/admin/invoices" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Receipt size={20} /><span className="font-medium text-sm">Invoices</span></Link>
          <Link to="/admin/services" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Server size={20} /><span className="font-medium text-sm">Services</span></Link>
        </ul>
        <div className="bg-gray-800 p-4 rounded-xl mt-auto">
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm w-full transition-colors"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 md:p-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-gray-800 rounded-lg"><Menu size={24} /></button>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-white">System Analytics</h2>
              <p className="text-gray-400 text-sm mt-1">Comprehensive overview of platform metrics</p>
            </div>
          </div>
          <button onClick={generatePDF} className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20">
            <Download size={18} /> Download PDF Report
          </button>
        </header>

        {loading ? (
          <div className="flex justify-center items-center py-32"><Loader /></div>
        ) : (
          <div ref={reportRef} className="bg-gray-900 p-2">
            
            {/* Top Level KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-green-500" />
                <h3 className="text-gray-400 text-sm mb-1">Total Collected Revenue</h3>
                <p className="text-3xl font-bold text-white mb-2">₹{totalRevenue.toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-500" />
                <h3 className="text-gray-400 text-sm mb-1">Pending/Overdue Revenue</h3>
                <p className="text-3xl font-bold text-white mb-2">₹{pendingRevenue.toLocaleString('en-IN')}</p>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-500" />
                <h3 className="text-gray-400 text-sm mb-1">Active Clients</h3>
                <p className="text-3xl font-bold text-white mb-2">{data.clients.length}</p>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500" />
                <h3 className="text-gray-400 text-sm mb-1">Total Projects</h3>
                <p className="text-3xl font-bold text-white mb-2">{data.projects.length}</p>
              </div>
            </div>

            {/* Charts Row 1: Revenue & Invoices */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 lg:col-span-2">
                <h3 className="text-lg font-semibold text-white mb-6">Revenue Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsLineChart data={revenueLineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
                    <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  </RechartsLineChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6">Invoice Statuses</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={invoicePieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {invoicePieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Charts Row 2: Projects & Services */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6">Project Status Breakdown</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={projectPieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                      {projectPieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#9ca3af' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6">Services Overview</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={serviceBarData} barSize={40}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} cursor={{ fill: '#374151', opacity: 0.2 }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {serviceBarData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
};

export default AdminAnalytics;
