
import axios from "axios";
import keycloak from "../auth/keycloak";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(
    async (config) => {
        if (keycloak.authenticated) {
            await keycloak.updateToken(30);

            if (keycloak.token) {
                config.headers.Authorization = `Bearer ${keycloak.token}`;
            }
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
