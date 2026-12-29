

import axios from "axios";
import keycloak from "../auth/keycloak";

const agentApi = axios.create({
    baseURL:
        import.meta.env.VITE_AGENT_API_BASE_URL ||
        "http://127.0.0.1:8000",
    headers: {
        "Content-Type": "application/json",
    },
});

agentApi.interceptors.request.use(
    async (config) => {
        if (!keycloak.authenticated) {
            throw new Error("User is not authenticated");
        }

        await keycloak.updateToken(30);

        if (keycloak.token) {
            config.headers.Authorization = `Bearer ${keycloak.token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export default agentApi;
