import React, { useState, useEffect } from 'react';
import { Trash2,FileText, LayoutDashboard, CheckSquare, Users, Activity, Menu, X,BadgeInfo, Building2, FolderOpen, Receipt } from 'lucide-react';
import { getTasks, deleteTask } from '../services/api';
import { Link } from 'react-router-dom';

const AdminTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await getTasks();
      setTasks(res.data);
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await deleteTask(id);
        fetchTasks();
      } catch (err) { alert('Failed to delete task'); }
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100 font-sans">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      
      {/* Sidebar (Simplified for this page) */}
      <aside className={`w-64 bg-gray-900 border-r border-gray-800 flex flex-col p-6 fixed h-full z-40 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3"><div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center"><Activity size={20} className="text-white" /></div><h1 className="text-xl font-bold text-white">TaskFlow</h1></div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400"><X size={24} /></button>
        </div>
        <ul className="space-y-2 flex-1">
          <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><LayoutDashboard size={20} /><span>Dashboard</span></Link>
          <Link to="/admin/tasks" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 cursor-pointer"><CheckSquare size={20} /><span>Tasks</span></Link>
          <Link to="/admin/employees" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Users size={20} /><span>Employees</span></Link>
          <Link to="/admin/employee-profiles" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-all"><BadgeInfo size={20} /><span className="font-medium text-sm">Profiles</span></Link>
          <Link to="/admin/documentation" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FileText size={20} /><span className="font-medium text-sm">Documentation</span></Link>
          <Link to="/admin/clients" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Building2 size={20} /><span className="font-medium text-sm">Clients</span></Link>
          <Link to="/admin/projects" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FolderOpen size={20} /><span className="font-medium text-sm">Projects</span></Link>
          <Link to="/admin/invoices" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Receipt size={20} /><span className="font-medium text-sm">Invoices</span></Link>
        </ul>
      </aside>

      <main className="flex-1 lg:ml-64 p-4 md:p-8">
        <header className="flex items-center gap-4 mb-8">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-gray-800 rounded-lg"><Menu size={24} /></button>
          <h2 className="text-2xl font-bold text-white">All Tasks</h2>
        </header>

        <div className="bg-gray-800/50 border border-gray-700 rounded-2xl overflow-hidden">
          <table className="w-full text-left min-w-[600px]">
            <thead><tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-700"><th className="p-4">Task</th><th className="p-4">Assignee</th><th className="p-4">Priority</th><th className="p-4">Status</th><th className="p-4">Deadline</th><th className="p-4">Action</th></tr></thead>
            <tbody className="divide-y divide-gray-700">
              {tasks.map(task => (
                <tr key={task._id} className="hover:bg-gray-700/30 transition-colors">
                  <td className="p-4 font-medium">{task.title}</td>
                  <td className="p-4 text-gray-300">{task.assignedTo?.name}</td>
                  <td className="p-4"><span className={`px-2 py-1 rounded text-xs ${task.priority === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>{task.priority}</span></td>
                  <td className="p-4 text-gray-300">{task.status}</td>
                  <td className="p-4 text-gray-400 text-sm">{new Date(task.deadline).toLocaleDateString()}</td>
                  <td className="p-4">
                    <button onClick={() => handleDelete(task._id)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tasks.length === 0 && (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckSquare size={32} className="text-gray-600" />
              </div>
              <p className="text-gray-500 text-lg">No tasks found.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminTasks;