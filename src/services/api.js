import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const api = {
    // Units
    getUnits: () => apiClient.get('/units'),
    createUnit: (data) => apiClient.post('/units', data),
    updateUnit: (id, data) => apiClient.put(`/units/${id}`, data),
    deleteUnit: (id) => apiClient.delete(`/units/${id}`),

    // VATs
    getVats: () => apiClient.get('/vats'),
    createVat: (data) => apiClient.post('/vats', data),
    updateVat: (id, data) => apiClient.put(`/vats/${id}`, data),
    deleteVat: (id) => apiClient.delete(`/vats/${id}`),

    // Products
    getProducts: () => apiClient.get('/products'),
    createProduct: (data) => apiClient.post('/products', data),
    updateProduct: (id, data) => apiClient.put(`/products/${id}`, data),
    deleteProduct: (id) => apiClient.delete(`/products/${id}`),

    // Clients
    getClients: () => apiClient.get('/clients'),
    createClient: (data) => apiClient.post('/clients', data),
    updateClient: (id, data) => apiClient.put(`/clients/${id}`, data),
    deleteClient: (id) => apiClient.delete(`/clients/${id}`),

    // Quotations
    getQuotations: () => apiClient.get('/quotations'),
    getQuotationById: (id) => apiClient.get(`/quotations/${id}`),
    saveQuotation: (data) => apiClient.post('/quotations', data),
    deleteQuotation: (id) => apiClient.delete(`/quotations/${id}`),
    searchQuotations: (params) => apiClient.get('/quotations/search', { params }),
};

export default api;
