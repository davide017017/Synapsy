import Credentials from "next-auth/providers/credentials";
import { type NextAuthOptions } from "next-auth";
import { type JWT } from "next-auth/jwt";
import { url } from "@/lib/api/endpoints";

// I token Laravel non scadono: qui si verifica solo che siano ancora validi,
// senza sostituirli (una risposta persa non può più invalidare la sessione).
const TOKEN_CHECK_INTERVAL_SECONDS = 10 * 60;
const TOKEN_CHECK_RETRY_SECONDS = 60;
const TOKEN_CHECK_TIMEOUT_MS = 5000;

const nowInSeconds = () => Math.floor(Date.now() / 1000);

async function checkAccessToken(token: JWT): Promise<JWT> {
    try {
        const res = await fetch(url("me"), {
            headers: {
                Authorization: `Bearer ${token.accessToken as string}`,
                Accept: "application/json",
            },
            cache: "no-store",
            signal: AbortSignal.timeout(TOKEN_CHECK_TIMEOUT_MS),
        });

        // Solo il 401 conferma che la sessione non è più valida
        if (res.status === 401) return { ...token, refreshError: "RefreshAccessTokenError" };
        if (!res.ok) throw new Error(`Token check failed: ${res.status}`);

        return { ...token, tokenCheckAt: nowInSeconds() + TOKEN_CHECK_INTERVAL_SECONDS, refreshError: undefined };
    } catch (err) {
        // Errore temporaneo: la sessione resta, si riprova alla prima lettura utile
        console.warn("[NextAuth] verifica token rimandata:", err);
        return { ...token, tokenCheckAt: nowInSeconds() + TOKEN_CHECK_RETRY_SECONDS, refreshError: undefined };
    }
}

export const authOptions: NextAuthOptions = {
    providers: [
        Credentials({
            name: "Credentials",
            credentials: {
                email: { type: "email" },
                password: { type: "password" },
            },
            async authorize(credentials) {
                const payload = {
                    email: credentials?.email,
                    password: credentials?.password,
                };

                let res: Response;

                try {
                    res = await fetch(url("login"), {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Accept: "application/json",
                        },
                        body: JSON.stringify(payload),
                    });
                } catch (err) {
                    console.error("LOGIN NETWORK ERROR", err);
                    return null;
                }

                const contentType = res.headers.get("content-type") || "";

                if (!contentType.includes("application/json")) {
                    const raw = await res.text().catch(() => "");
                    console.error("LOGIN NON-JSON RESPONSE", {
                        status: res.status,
                        contentType,
                        preview: raw.slice(0, 1000),
                    });
                    return null;
                }

                let data: any = null;
                try {
                    data = await res.json();
                } catch (e) {
                    console.error("LOGIN JSON PARSE ERROR", e);
                    return null;
                }

                if (!res.ok) {
                    console.error("LOGIN FAILED (status not ok)", data);
                    return null;
                }

                const token =
                    data?.token ??
                    data?.access_token ??
                    data?.data?.token ??
                    data?.data?.access_token;

                const user = data?.user ?? data?.data?.user ?? data?.data ?? null;

                if (!token || !user) {
                    console.error("LOGIN FAILED (missing token or user)", data);
                    return null;
                }

                return {
                    id: user.id?.toString?.() ?? String(user.id),
                    name: user.name ?? undefined,
                    email: user.email ?? undefined,
                    access_token: token,
                    is_admin: user.is_admin ?? false,
                    is_demo: user.is_demo ?? false,
                } as any;
            },
        }),

        Credentials({
            id: "token-login",
            name: "TokenLogin",
            credentials: { token: { type: "text" } },
            async authorize(credentials) {
                if (!credentials?.token) return null;
                const res = await fetch(url("me"), {
                    headers: { Authorization: `Bearer ${credentials.token}` },
                });
                if (!res.ok) return null;
                const user = await res.json();
                return {
                    id: user.id.toString(),
                    name: user.name ?? undefined,
                    email: user.email ?? undefined,
                    access_token: credentials.token,
                    is_admin: user.is_admin ?? false,
                    is_demo: user.is_demo ?? false,
                } as any;
            },
        }),
    ],

    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 giorni
    },
    jwt: {
        maxAge: 15 * 60, // 15 minuti
    },

    callbacks: {
        async jwt({ token, user }) {
            // Prima autenticazione: salva il token e programma la prima verifica
            if (user) {
                token.accessToken = (user as any).access_token;
                token.tokenCheckAt = nowInSeconds() + TOKEN_CHECK_INTERVAL_SECONDS;
                token.isAdmin = (user as any).is_admin ?? false;
                token.isDemo = (user as any).is_demo ?? false;
                return token;
            }

            // Letture successive: verifica periodica del token backend
            if (nowInSeconds() >= (token.tokenCheckAt ?? 0)) return checkAccessToken(token);

            return token;
        },

        async session({ session, token }) {
            (session as any).accessToken = token.accessToken;
            (session.user as any).is_admin = token.isAdmin ?? false;
            (session.user as any).is_demo = token.isDemo ?? false;
            // Espone l'errore di refresh al client (per mostrare un avviso UX)
            if (token.refreshError) {
                (session as any).error = token.refreshError;
            }
            return session;
        },
    },

    pages: {
        signIn: "/login",
        error: "/login?error=true",
    },
    debug: process.env.NODE_ENV === "development",
};
