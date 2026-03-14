// lib/axios.js
import axios from 'axios';

export const axiosInstance = axios.create({
    baseURL: "http://localhost:3000/api",  // Backend URL
    timeout: 10000,
    // ❌ WITHCREDENTIALS = FALSE - dahil token-based ka
    // withCredentials: true,  // COMMENT OUT OR REMOVE
});

// Request interceptor
axiosInstance.interceptors.request.use(
    (config) => {
        console.log('➡️ Request:', {
            method: config.method?.toUpperCase(),
            url: config.url,
            baseURL: config.baseURL,
            fullURL: `${config.baseURL}${config.url}`
        });
        
        // ✅ KUNIN ANG TOKEN SA LOCALSTORAGE
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
            console.log('✅ Token added to request headers');
        } else {
            console.log('❌ No token found in localStorage');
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
            // Remove invalid token
            localStorage.removeItem('token');
            // Optionally redirect to login
            // window.location.href = '/login';
        }
        
        return Promise.reject(error);
    }
);