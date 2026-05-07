import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Auth
export const registerUser = (userData) => API.post('/auth/register', userData);
export const loginUser = (credentials) => API.post('/auth/login', credentials);

// Tasks
export const getTasks = () => API.get('/tasks');
export const getMyTasks = (userId) => API.get(`/tasks/my-tasks?userId=${userId}`);
export const createTask = (taskData) => API.post('/tasks', taskData);
export const updateTaskStatus = (id, status) => API.put(`/tasks/${id}`, { status });
export const deleteTask = (id) => API.delete(`/tasks/${id}`);
// Add these exports
export const addEmployee = (empData) => API.post('/employees', empData);
export const deleteEmployee = (id) => API.delete(`/employees/${id}`);

// Users (for Admin)
export const getEmployees = () => API.get('/users/employees');

// Employee Profiles (new)
export const getEmployeeProfiles = () => API.get('/employee-profiles');
export const addEmployeeProfile = (data) => API.post('/employee-profiles', data);
export const deleteEmployeeProfile = (id) => API.delete(`/employee-profiles/${id}`);
export const getEmployeeProfileById = (id) => API.get(`/employee-profiles/${id}`);

// Documentation
export const getAllDocuments = () => API.get('/documentation');
export const getMyDocuments = (userId) => API.get(`/documentation/my?userId=${userId}`);
export const uploadDocument = (formData) => API.post('/documentation', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteDocument = (id) => API.delete(`/documentation/${id}`);
export const updateDocumentStatus = (id, data) => API.put(`/documentation/${id}/status`, data);
export const downloadDocument = (id) => API.get(`/documentation/download/${id}`, { responseType: 'blob' });

// Clients
export const getClients = () => API.get('/clients');
export const getClientById = (id) => API.get(`/clients/${id}`);
export const createClient = (data) => API.post('/clients', data);
export const updateClient = (id, data) => API.put(`/clients/${id}`, data);
export const deleteClient = (id) => API.delete(`/clients/${id}`);

// Projects
export const getProjects = (clientId) => API.get(`/projects${clientId ? `?clientId=${clientId}` : ''}`);
export const getProjectById = (id) => API.get(`/projects/${id}`);
export const createProject = (data) => API.post('/projects', data);
export const updateProject = (id, data) => API.put(`/projects/${id}`, data);
export const deleteProject = (id) => API.delete(`/projects/${id}`);

// Invoices
export const getInvoices = () => API.get('/invoices');
export const getInvoiceById = (id) => API.get(`/invoices/${id}`);
export const createInvoice = (data) => API.post('/invoices', data);
export const updateInvoice = (id, data) => API.put(`/invoices/${id}`, data);
export const deleteInvoice = (id) => API.delete(`/invoices/${id}`);
export const downloadInvoicePDF = (id) => API.get(`/invoices/${id}/download`, { responseType: 'blob' });

// Services
export const getServices = () => API.get('/services');
export const getServiceById = (id) => API.get(`/services/${id}`);
export const createService = (data) => API.post('/services', data);
export const updateService = (id, data) => API.put(`/services/${id}`, data);
export const deleteService = (id) => API.delete(`/services/${id}`);

export default API;