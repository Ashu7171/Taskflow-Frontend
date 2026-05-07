// pages/AdminEmployeeProfiles.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard,FileText, CheckSquare, Users, Activity, Menu, X, Trash2, UserPlus, BadgeInfo, Building2, FolderOpen, Receipt } from 'lucide-react';
import { getEmployeeProfiles, addEmployeeProfile, deleteEmployeeProfile } from '../services/api';

const AdminEmployeeProfiles = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', designation: '',
    department: '', employeeId: '', dateOfJoining: '',
    employmentType: 'full-time', phone: '',
    address: { city: '', state: '', country: '' }
  });

  useEffect(() => { fetchEmployees(); }, []);

  const fetchEmployees = async () => {
    try {
      const res = await getEmployeeProfiles();
      setEmployees(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addEmployeeProfile(formData);
      setIsModalOpen(false);
      setFormData({
        firstName: '', lastName: '', email: '', designation: '',
        department: '', employeeId: '', dateOfJoining: '',
        employmentType: 'full-time', phone: '',
        address: { city: '', state: '', country: '' }
      });
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add employee');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this employee profile?')) {
      try {
        await deleteEmployeeProfile(id);
        fetchEmployees();
      } catch (err) {
        alert('Failed to delete');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  return (
    <div className="flex min-h-screen bg-gray-900 text-gray-100 font-sans">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`w-64 bg-gray-900 border-r border-gray-800 flex flex-col p-6 fixed h-full z-40 transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Activity size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-wide">TaskFlow</h1>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400"><X size={24} /></button>
        </div>

        <ul className="space-y-2 flex-1">
          <Link to="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all">
            <LayoutDashboard size={20} /><span className="font-medium text-sm">Dashboard</span>
          </Link>
          <Link to="/admin/tasks" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all">
            <CheckSquare size={20} /><span className="font-medium text-sm">Tasks</span>
          </Link>
          <Link to="/admin/employees" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all">
            <Users size={20} /><span className="font-medium text-sm">Employees</span>
          </Link>
          <Link to="/admin/employee-profiles" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 cursor-pointer">
            <BadgeInfo size={20} /><span className="font-medium text-sm">Profiles</span>
          </Link>
          <Link to="/admin/documentation" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FileText size={20} /><span className="font-medium text-sm">Documentation</span></Link>
          <Link to="/admin/clients" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Building2 size={20} /><span className="font-medium text-sm">Clients</span></Link>
          <Link to="/admin/projects" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><FolderOpen size={20} /><span className="font-medium text-sm">Projects</span></Link>
          <Link to="/admin/invoices" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 cursor-pointer transition-all"><Receipt size={20} /><span className="font-medium text-sm">Invoices</span></Link>
        </ul>

        <div className="bg-gray-800 p-4 rounded-xl mt-auto">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold">A</div>
            <div>
              <p className="text-sm font-semibold text-white">Admin</p>
              <p className="text-xs text-indigo-400">Super Admin</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm w-full transition-colors">
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 p-4 md:p-8">
        <header className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 bg-gray-800 rounded-lg">
              <Menu size={24} />
            </button>
            <h2 className="text-2xl font-bold text-white">Employee Profiles</h2>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
          >
            <UserPlus size={18} /> Add Profile
          </button>
        </header>

        {loading ? (
          <p className="text-center text-gray-400 mt-20">Loading...</p>
        ) : (
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[900px]">
                <thead>
                  <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-700">
                    <th className="p-4">Employee ID</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Designation</th>
                    <th className="p-4">Department</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">City</th>
                    <th className="p-4">Joined</th>
                    <th className="p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {employees.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="p-8">
                        <div className="text-center py-10">
                          <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                            <BadgeInfo size={32} className="text-gray-600" />
                          </div>
                          <p className="text-gray-500 text-lg">No employee profiles found.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    employees.map(emp => (
                      <tr key={emp._id} className="hover:bg-gray-700/30 transition-colors">
                        <td className="p-4 text-indigo-400 font-mono text-sm">{emp.employeeId || '—'}</td>
                        <td className="p-4 font-medium text-white">{emp.firstName} {emp.lastName}</td>
                        <td className="p-4 text-gray-400 text-sm">{emp.email}</td>
                        <td className="p-4 text-gray-300 text-sm">{emp.designation || '—'}</td>
                        <td className="p-4 text-gray-300 text-sm">{emp.department || '—'}</td>
                        <td className="p-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            {emp.employmentType}
                          </span>
                        </td>
                        <td className="p-4 text-gray-400 text-sm">{emp.phone || '—'}</td>
                        <td className="p-4 text-gray-400 text-sm">{emp.address?.city || '—'}</td>
                        <td className="p-4 text-gray-400 text-sm whitespace-nowrap">
                          {emp.dateOfJoining ? new Date(emp.dateOfJoining).toLocaleDateString() : '—'}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedEmployee(emp)}
                              className="p-2 text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition-colors"
                              title="View Full Profile"
                            >
                              <BadgeInfo size={18} />
                            </button>
                            <button
                              onClick={() => handleDelete(emp._id)}
                              className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* View Profile Modal */}
        {selectedEmployee && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 rounded-2xl w-full max-w-lg border border-gray-700 shadow-2xl">
              <div className="p-6 border-b border-gray-700 flex justify-between items-center">
                <h3 className="text-xl font-bold text-white">Employee Profile</h3>
                <button onClick={() => setSelectedEmployee(null)} className="text-gray-400 hover:text-white">
                  <X size={24} />
                </button>
              </div>
              <div className="p-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white text-2xl font-bold">
                    {selectedEmployee.firstName?.[0]}{selectedEmployee.lastName?.[0]}
                  </div>
                  <div>
                    <p className="text-xl font-bold text-white">{selectedEmployee.firstName} {selectedEmployee.lastName}</p>
                    <p className="text-indigo-400 text-sm">{selectedEmployee.designation || 'No designation'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  {[
                    { label: 'Employee ID', value: selectedEmployee.employeeId },
                    { label: 'Email', value: selectedEmployee.email },
                    { label: 'Department', value: selectedEmployee.department },
                    { label: 'Employment Type', value: selectedEmployee.employmentType },
                    { label: 'Phone', value: selectedEmployee.phone },
                    { label: 'Date of Joining', value: selectedEmployee.dateOfJoining ? new Date(selectedEmployee.dateOfJoining).toLocaleDateString() : '—' },
                    { label: 'City', value: selectedEmployee.address?.city },
                    { label: 'State', value: selectedEmployee.address?.state },
                    { label: 'Country', value: selectedEmployee.address?.country },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-gray-700/50 rounded-lg p-3">
                      <p className="text-gray-400 text-xs mb-1">{label}</p>
                      <p className="text-white font-medium">{value || '—'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Profile Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-gray-800 rounded-2xl w-full max-w-lg border border-gray-700 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-700 flex justify-between items-center sticky top-0 bg-gray-800 z-10">
                <h3 className="text-xl font-bold text-white">Add Employee Profile</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={24} /></button>
              </div>
              <form onSubmit={handleAdd} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">First Name</label>
                    <input required value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Last Name</label>
                    <input required value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-400 text-sm mb-1">Email</label>
                  <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Employee ID</label>
                    <input value={formData.employeeId} onChange={e => setFormData({...formData, employeeId: e.target.value})} placeholder="EMP-001" className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Phone</label>
                    <input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Designation</label>
                    <input value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Department</label>
                    <input value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Employment Type</label>
                    <select value={formData.employmentType} onChange={e => setFormData({...formData, employmentType: e.target.value})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none">
                      <option value="full-time">Full-time</option>
                      <option value="part-time">Part-time</option>
                      <option value="contract">Contract</option>
                      <option value="intern">Intern</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Date of Joining</label>
                    <input type="date" value={formData.dateOfJoining} onChange={e => setFormData({...formData, dateOfJoining: e.target.value})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">City</label>
                    <input value={formData.address.city} onChange={e => setFormData({...formData, address: {...formData.address, city: e.target.value}})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">State</label>
                    <input value={formData.address.state} onChange={e => setFormData({...formData, address: {...formData.address, state: e.target.value}})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-sm mb-1">Country</label>
                    <input value={formData.address.country} onChange={e => setFormData({...formData, address: {...formData.address, country: e.target.value}})} className="w-full bg-gray-700 border border-gray-600 rounded-lg p-2.5 text-white focus:border-indigo-500 outline-none" />
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2.5 bg-gray-700 rounded-xl hover:bg-gray-600 transition-colors">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 bg-indigo-600 rounded-xl hover:bg-indigo-500 transition-colors font-medium">Add Profile</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminEmployeeProfiles;