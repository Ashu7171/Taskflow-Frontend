import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, BadgeInfo, CheckSquare, Users, Bell, Plus, LogOut, Activity, X, Menu, FileText, Building2, FolderOpen, Receipt, Server, AlertCircle, LineChart } from 'lucide-react';

import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { getTasks, createTask, getEmployees } from '../services/api';
import Loader from '../components/Loader';

const AdminDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [taskRes, empRes] = await Promise.all([getTasks(), getEmployees()]);
      setTasks(taskRes.data);
      setEmployees(empRes.data);
    } catch (err) {
      console.error("Failed to load data", err);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    total: tasks.length,
    inProgress: tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'done').length,
    teamMembers: employees.length
  };

  // Pie chart data
  const taskStatusData = [
    { name: 'In Progress', value: stats.inProgress, color: '#6366f1' },
    { name: 'Completed', value: stats.completed, color: '#10b981' },
    { name: 'Todo', value: Math.max(0, stats.total - stats.inProgress - stats.completed), color: '#374151' },
  ];

  // Team performance bar chart data — derived from tasks grouped by employee
  const teamPerformanceData = employees.map(emp => {
    const empId = emp._id || emp.id;
    const assigned = tasks.filter(t => {
      const assignedId = t.assignedTo?._id || t.assignedTo;
      return String(assignedId) === String(empId);
    }).length;
    const completed = tasks.filter(t => {
      const assignedId = t.assignedTo?._id || t.assignedTo;
      return String(assignedId) === String(empId) && t.status === 'done';
    }).length;
    return { name: emp.name, Assigned: assigned, Completed: completed };
  });

  const overdueTasks = tasks.filter(t => t.status !== 'done' && new Date(t.deadline) < new Date());

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm">
          <p className="text-white font-semibold">{payload[0].name}</p>
          <p className="text-gray-300">{payload[0].value} tasks</p>
        </div>
      );
    }
    return null;
  };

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
          <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 cursor-pointer"><LayoutDashboard size={20} /><span className="font-medium text-sm">Dashboard</span></Link>
          <Link to="/admin/analytics" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><LineChart size={20} /><span className="font-medium text-sm">Analytics</span></Link>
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
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold">A</div>
            <div><p className="text-sm font-semibold text-white">Admin</p><p className="text-xs text-indigo-400">Super Admin</p></div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm w-full transition-colors"><LogOut size={16} /> Sign out</button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 md:p-8 relative">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-gray-800 rounded-lg"><Menu size={24} /></button>
            <h2 className="text-xl md:text-2xl font-bold text-white">Admin Dashboard</h2>
          </div>
        </header>

        {loading ? (
          <div className="flex justify-center items-center py-32"><Loader /></div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-indigo-500" /><h3 className="text-3xl font-bold text-white mb-1">{stats.total}</h3><p className="text-gray-400 text-sm">Total Tasks</p></div>
              <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-pink-500" /><h3 className="text-3xl font-bold text-white mb-1">{stats.inProgress}</h3><p className="text-gray-400 text-sm">In Progress</p></div>
              <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-green-500" /><h3 className="text-3xl font-bold text-white mb-1">{stats.completed}</h3><p className="text-gray-400 text-sm">Completed</p></div>
              <div className="bg-gray-800/50 border border-gray-700 p-6 rounded-2xl relative overflow-hidden"><div className="absolute top-0 left-0 w-full h-1 bg-amber-500" /><h3 className="text-3xl font-bold text-white mb-1">{stats.teamMembers}</h3><p className="text-gray-400 text-sm">Employees</p></div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

              {/* Pie Chart — Task Status */}
              <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6">Task Status</h3>
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <ResponsiveContainer width={200} height={200}>
                    <PieChart>
                      <Pie
                        data={taskStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={3}
                        dataKey="value"
                        strokeWidth={0}
                      >
                        {taskStatusData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-col gap-3">
                    {taskStatusData.map((entry, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
                        <span className="text-gray-300 text-sm">{entry.name}</span>
                        <span className="ml-auto text-white font-semibold text-sm pl-4">{entry.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bar Chart — Team Performance */}
              <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-6">Team Performance</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={teamPerformanceData} barSize={10} barGap={4}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff', fontWeight: 600 }}
                      itemStyle={{ color: '#d1d5db' }}
                    />
                    <Legend
                      wrapperStyle={{ paddingTop: '12px', fontSize: '12px', color: '#9ca3af' }}
                    />
                    <Bar dataKey="Assigned" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Completed" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Overdue Tasks Table */}
            <div className="bg-red-900/10 border border-red-500/30 rounded-2xl overflow-hidden mb-8 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
              <div className="p-6 border-b border-red-500/20 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-red-400 flex items-center gap-2"><AlertCircle size={20} /> Overdue Tasks</h3>
                <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">{overdueTasks.length} Overdue</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                  <thead>
                    <tr className="text-red-300/70 text-xs uppercase tracking-wider border-b border-red-500/20">
                      <th className="p-4 font-medium">Task</th>
                      <th className="p-4 font-medium">Assignee</th>
                      <th className="p-4 font-medium">Priority</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium">Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-red-500/10">
                    {overdueTasks.length === 0 ? (
                       <tr><td colSpan="5" className="p-8 text-center text-red-400/60 font-medium">No overdue tasks! You're all caught up.</td></tr>
                    ) : overdueTasks.slice(0, 5).map(task => (
                      <tr key={task._id} className="hover:bg-red-500/5 transition-colors">
                        <td className="p-4 font-medium text-white">{task.title}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-red-500 to-orange-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {(task.assignedTo?.name || 'U')[0].toUpperCase()}
                            </div>
                            <span className="text-gray-300 text-sm">{task.assignedTo?.name || 'Unknown'}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            task.priority === 'high' ? 'bg-red-500/20 text-red-300 border-red-500/30' :
                            task.priority === 'medium' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' :
                            'bg-blue-500/20 text-blue-300 border-blue-500/30'
                          }`}>{task.priority}</span>
                        </td>
                        <td className="p-4">
                          <span className={`flex items-center gap-1.5 text-xs font-semibold ${
                            task.status === 'in-progress' ? 'text-indigo-300' : 'text-gray-400'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              task.status === 'in-progress' ? 'bg-indigo-400' : 'bg-gray-400'
                            }`} />
                            {task.status}
                          </span>
                        </td>
                        <td className="p-4 text-red-400 font-semibold text-sm whitespace-nowrap">
                          {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Tasks Table */}
            <div className="bg-gray-800/50 border border-gray-700 rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                <h3 className="text-lg font-semibold text-white">Recent Tasks</h3>
                <span className="text-gray-400 text-sm">{tasks.length} total</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[600px]">
                  <thead>
                    <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-700">
                      <th className="p-4 font-medium">Task</th>
                      <th className="p-4 font-medium">Assignee</th>
                      <th className="p-4 font-medium">Priority</th>
                      <th className="p-4 font-medium">Status</th>
                      <th className="p-4 font-medium">Due Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {tasks.slice(0, 5).map(task => (
                      <tr key={task._id} className="hover:bg-gray-700/30 transition-colors">
                        <td className="p-4 font-medium text-white">{task.title}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {(task.assignedTo?.name || 'U')[0].toUpperCase()}
                            </div>
                            <span className="text-gray-300 text-sm">{task.assignedTo?.name || 'Unknown'}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            task.priority === 'high' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                            task.priority === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-blue-500/10 text-blue-400 border-blue-500/20'
                          }`}>{task.priority}</span>
                        </td>
                        <td className="p-4">
                          <span className={`flex items-center gap-1.5 text-xs font-semibold ${
                            task.status === 'in-progress' ? 'text-indigo-400' :
                            task.status === 'done' ? 'text-green-400' : 'text-gray-400'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              task.status === 'in-progress' ? 'bg-indigo-400' :
                              task.status === 'done' ? 'bg-green-400' : 'bg-gray-400'
                            }`} />
                            {task.status}
                          </span>
                        </td>
                        <td className="p-4 text-gray-400 text-sm whitespace-nowrap">
                          {new Date(task.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;