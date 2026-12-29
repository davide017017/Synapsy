import axios from "axios";
import { ENV } from "./env";
import { storage } from "@/utils/storage";

export const TOKEN_KEY = "auth:token";

export const tokenStorage = {
    get: () => storage.get(TOKEN_KEY),
    set: (t: string) => storage.set(TOKEN_KEY, t),
    del: () => storage.remove(TOKEN_KEY),
};

export const api = axios.create({
    baseURL: ENV.API_BASE_URL,
    timeout: 15000,
});

// Interceptor: aggiunge l'header di autenticazione, se presente
api.interceptors.request.use(async (cfg) => {
    const t = await tokenStorage.get();
    if (t) {
        cfg.headers = cfg.headers ?? {};
        cfg.headers[ENV.TOKEN_HEADER] = t.startsWith("Bearer ") ? t : `Bearer ${t}`;
    }
    return cfg;
});
