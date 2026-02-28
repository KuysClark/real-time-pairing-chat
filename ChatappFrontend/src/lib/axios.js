import axios from 'axios';

export const axiosInstance = axios.create({
    baseURL: "http://localhost:3000/api",  
    withCredentials: true,
    timeout: 10000, // 10 seconds timeout
});

// Add request interceptor para makita kung ano ang sine-send
axiosInstance.interceptors.request.use(
    (config) => {
        console.log('🚀 Request:', {
            method: config.method,
            url: config.url,
            baseURL: config.baseURL,
            fullURL: `${config.baseURL}${config.url}`
        });
        return config;
    },
    (error) => {
        console.log('❌ Request Error:', error);
        return Promise.reject(error);
    }
);

// Add response interceptor para makita ang response/error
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
        console.log('❌ Response Error:', {
            message: error.message,
            code: error.code,
            url: error.config?.url,
            baseURL: error.config?.baseURL
        });
        
        if (error.code === 'ERR_NETWORK') {
            console.log('🔴 Network Error: Cannot connect to backend at', error.config?.baseURL);
            console.log('🔴 Check if backend is running on port 5000');
        }
        
        return Promise.reject(error);
    }
);