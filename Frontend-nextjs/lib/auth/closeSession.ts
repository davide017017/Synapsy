import { signOut } from "next-auth/react";
import { resetAllProviderCaches } from "@/context/resetCaches";
import { url } from "@/lib/api/endpoints";

const LOGOUT_TIMEOUT_MS = 3000;
const RECHECK_TIMEOUT_MS = 5000;

// Token della sessione già in chiusura: i suoi 401 tardivi vanno ignorati
let closingToken: string | null = null;
let pendingRecheck: Promise<void> | null = null;

const authHeaders = (token: string) => ({ Authorization: `Bearer ${token}`, Accept: "application/json" });

/** Uscita volontaria: revoca il token Laravel, poi chiude la sessione NextAuth anche se la revoca fallisce. */
export async function logout(token?: string): Promise<void> {
    closingToken = token ?? null;
    if (token) {
        await fetch(url("logout"), {
            method: "POST",
            headers: authHeaders(token),
            signal: AbortSignal.timeout(LOGOUT_TIMEOUT_MS),
        }).catch((err) => console.warn("Revoca token non riuscita:", err));
    }
    try {
        await resetAllProviderCaches();
        await signOut({ redirect: false });
    } catch (err) {
        closingToken = null;
        throw err;
    }
}

/** Sessione non più valida (401 di /me): va al login, una volta sola per token. */
export async function closeExpiredSession(token: string): Promise<void> {
    if (token === closingToken) return;
    closingToken = token;
    try {
        await signOut({ callbackUrl: "/login" });
    } catch (err) {
        console.warn("Chiusura sessione non riuscita:", err);
        closingToken = null;
    }
}

/** Una chiamata dati ha risposto 401: decide /me. Più 401 insieme condividono la stessa verifica. */
export function recheckSession(token: string): Promise<void> {
    if (token === closingToken) return Promise.resolve();
    pendingRecheck ??= fetch(url("me"), {
        headers: authHeaders(token),
        cache: "no-store",
        signal: AbortSignal.timeout(RECHECK_TIMEOUT_MS),
    })
        .then((res) => (res.status === 401 ? closeExpiredSession(token) : undefined))
        .catch((err) => console.warn("Verifica sessione non riuscita:", err))
        .finally(() => {
            pendingRecheck = null;
        });
    return pendingRecheck;
}
