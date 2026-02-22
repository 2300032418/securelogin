import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
    withCredentials: true, // Crucial for sending/receiving HttpOnly cookies
});

// Add a request interceptor to attach the access token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access');
        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Add a response interceptor to handle 401s (token expiry)
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        // If error is 401, we haven't retried yet, and we are not trying to reach the login or refresh endpoints
        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !originalRequest.url.includes('auth/login/') &&
            !originalRequest.url.includes('auth/token/refresh/')
        ) {
            originalRequest._retry = true;

            try {
                // Attempt silent refresh using the HttpOnly cookie
                const res = await api.post('auth/token/refresh/');
                const { access } = res.data;

                // Cache the new access token
                localStorage.setItem('access', access);

                // Update original request headers with new token and replay
                originalRequest.headers['Authorization'] = `Bearer ${access}`;
                return api(originalRequest);

            } catch (refreshError) {
                // If refresh fails (e.g., refresh token expired/missing), force logout
                localStorage.removeItem('access');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;
