import axios from "axios";

export type ApiError = { message: string; fields: Record<string, string> };

// Traduce gli errori di rete e del backend in messaggi per l'utente
export function toApiError(e: unknown, fallback: string): ApiError {
    if (!axios.isAxiosError(e)) return { message: fallback, fields: {} };
    if (e.code === "ECONNABORTED" || e.code === "ETIMEDOUT")
        return { message: "Il server non risponde. Riprova tra poco.", fields: {} };
    if (!e.response) return { message: "Connessione assente o server non raggiungibile.", fields: {} };

    const { status, data } = e.response;
    if (status === 401) return { message: "Sessione scaduta: esci e accedi di nuovo.", fields: {} };
    if (status === 422) {
        const fields: Record<string, string> = {};
        for (const [key, value] of Object.entries(data?.errors ?? {}))
            fields[key] = String(Array.isArray(value) ? value[0] : value);
        return { message: "Controlla i campi evidenziati.", fields };
    }
    return { message: fallback, fields: {} };
}
