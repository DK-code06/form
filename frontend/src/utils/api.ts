import axios from 'axios';

// Automatically detects if you are on localhost or cloud
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
});

export default api;