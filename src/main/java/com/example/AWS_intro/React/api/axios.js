import axios from 'axios';
const api = axios.create({
    baseURL: 'http://localhost:8000/api/v1', // The address of your Django Backend
    headers: {
        'Content-Type': 'application/json', // We are sending JSON data (text)
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`; // "Bearer" means "The bearer of this token is allowed in"
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;