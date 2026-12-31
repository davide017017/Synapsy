import { recheckSession } from "@/lib/auth/closeSession";

/** fetch per le chiamate dati autenticate: un 401 fa ricontrollare subito la sessione. */
export async function apiFetch(input: string, init: RequestInit): Promise<Response> {
    const res = await fetch(input, init);
    const token = new Headers(init.headers).get("Authorization")?.replace("Bearer ", "");
    if (res.status === 401 && token) void recheckSession(token);
    return res;
}
