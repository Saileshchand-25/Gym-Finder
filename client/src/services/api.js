import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    getMe: () => api.get('/auth/me')
};

// Gym API
export const gymAPI = {
    getAllGyms: (params) => api.get('/gyms', { params }),
    getGym: (id) => api.get(`/gyms/${id}`),
    getNearbyGyms: (lat, lng, maxDistance = 25000) => api.get('/gyms/nearby', { params: { lat, lng, maxDistance } }),
    createGym: (gymData) => api.post('/gyms', gymData),
    updateGym: (id, gymData) => api.put(`/gyms/${id}`, gymData),
    deleteGym: (id) => api.delete(`/gyms/${id}`),
    getMyGyms: () => api.get('/gyms/owner/me'),
    uploadGymImages: (id, formData) => api.post(`/gyms/${id}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    getStats: () => api.get('/gyms/stats'),
    getReviews: (id) => api.get(`/gyms/${id}/reviews`),
    createReview: (id, reviewData) => api.post(`/gyms/${id}/reviews`, reviewData)
};

export const userAPI = {
    uploadProfilePicture: (formData) => api.post('/users/profile/picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
};

export default api;
