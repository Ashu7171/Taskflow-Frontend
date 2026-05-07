import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import AdminTasks from './pages/AdminTasks';
import AdminEmployees from './pages/AdminEmployees';
import AdminEmployeeProfiles from './pages/AdminEmployeeProfiles';
import AdminDocumentation from './pages/AdminDocumentation';
import EmployeeDocumentation from './pages/EmployeeDocumentation';
import AdminClients from './pages/AdminClients';
import AdminProjects from './pages/AdminProjects';
import AdminInvoices from './pages/AdminInvoices';
import AdminServices from './pages/AdminServices';
import AdminAnalytics from './pages/AdminAnalytics';

const ProtectedRoute = ({ children, allowedRole }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (!user) {
    return <Navigate to="/" replace />;
  }
  
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/admin/analytics" element={<ProtectedRoute allowedRole="admin"><AdminAnalytics /></ProtectedRoute>} />
        <Route path="/admin/tasks" element={<ProtectedRoute allowedRole="admin"><AdminTasks /></ProtectedRoute>} />
        <Route path="/admin/employees" element={<ProtectedRoute allowedRole="admin"><AdminEmployees /></ProtectedRoute>} />
        <Route path="/admin/employee-profiles" element={<AdminEmployeeProfiles />} />
        <Route path="/admin/documentation" element={<ProtectedRoute allowedRole="admin"><AdminDocumentation /></ProtectedRoute>} />
        <Route path="/admin/clients" element={<ProtectedRoute allowedRole="admin"><AdminClients /></ProtectedRoute>} />
        <Route path="/admin/projects" element={<ProtectedRoute allowedRole="admin"><AdminProjects /></ProtectedRoute>} />
        <Route path="/admin/invoices" element={<ProtectedRoute allowedRole="admin"><AdminInvoices /></ProtectedRoute>} />
        <Route path="/admin/services" element={<ProtectedRoute allowedRole="admin"><AdminServices /></ProtectedRoute>} />


        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/employee/dashboard" 
          element={
            <ProtectedRoute allowedRole="employee">
              <EmployeeDashboard />
            </ProtectedRoute>
          } 
        />
        <Route
          path="/employee/documentation"
          element={
            <ProtectedRoute allowedRole="employee">
              <EmployeeDocumentation />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;