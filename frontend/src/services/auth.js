export const setTokens = (access, refresh) => {
    localStorage.setItem('access', access);
    if (refresh) localStorage.setItem('refresh', refresh);
};

export const getAccessToken = () => localStorage.getItem('access');
export const getRefreshToken = () => localStorage.getItem('refresh');

export const clearAuth = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
};
