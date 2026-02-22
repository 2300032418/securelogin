import axios from 'axios';
import { getAccessToken, getRefreshToken, setTokens, clearAuth } from './auth';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
});

api.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes('token/')) {
            originalRequest._retry = true;
            try {
                const refresh = getRefreshToken();
                if (!refresh) throw new Error("No refresh");
                const res = await axios.post('http://127.0.0.1:8000/api/token/refresh/', { refresh });
                setTokens(res.data.access, res.data.refresh);
                originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
                return api(originalRequest);
            } catch (err) {
                clearAuth();
                window.location.href = '/login';
                return Promise.reject(err);
            }
        }
        return Promise.reject(error);
    }
);
export default api;
