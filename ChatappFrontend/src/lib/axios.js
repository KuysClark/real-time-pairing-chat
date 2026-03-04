// lib/axios.js
import axios from 'axios';

export const axiosInstance = axios.create({
    baseURL: "http://localhost:3000/api",  // ✅ Dapat 5000, hindi 3000
    withCredentials: true,                  // ✅ Dapat true para sa cookies
    timeout: 10000,
});

// Request interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        console.log('➡️ Request:', {
            method: config.method?.toUpperCase(),
            url: config.url,
            baseURL: config.baseURL,
            fullURL: `${config.baseURL}${config.url}`,
            withCredentials: config.withCredentials
        });
        
        // Kung may token sa localStorage (optional, kasi naka-cookies ka na)
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor
axiosInstance.interceptors.response.use(
    (response) => {
        console.log('✅ Response:', {
            status: response.status,
            data: response.data,
            url: response.config.url
        });
        return response;
    },
    (error) => {
        console.log('❌ Error:', {
            message: error.message,
            status: error.response?.status,
            data: error.response?.data,
            url: error.config?.url
        });
        
        // 401 Unauthorized - token expired or invalid
        if (error.response?.status === 401) {
            console.log('🔐 Session expired - please login again');
            // Optionally redirect to login
            // window.location.href = '/login';
        }
        
        return Promise.reject(error);
    }
);