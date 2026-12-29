/** @type {import('next').NextConfig} */

// Security Headers
const securityHeaders = [
    // Impedisce il clickjacking: la pagina non può essere caricata in iframe
    {
        key: "X-Frame-Options",
        value: "DENY",
    },
    // Impedisce lo sniffing del Content-Type
    {
        key: "X-Content-Type-Options",
        value: "nosniff",
    },
    // Controlla le informazioni del referrer inviate nelle richieste
    {
        key: "Referrer-Policy",
        value: "strict-origin-when-cross-origin",
    },
    // Limita l'accesso a funzionalità browser sensibili
    {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), payment=()",
    },
    // Content Security Policy
    // NOTE: 'unsafe-inline' è richiesto da Next.js per gli stili inline
    // e gli script di inizializzazione tema. Da restringere in futuro
    // con nonce-based CSP quando si migra a un setup più strict.
    {
        key: "Content-Security-Policy",
        value: [
            // Sorgenti di default: solo stessa origine
            "default-src 'self'",
            // Script: stessa origine + inline (richiesto da Next.js)
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
            // Stili: stessa origine + inline (Tailwind CSS / framer-motion)
            "style-src 'self' 'unsafe-inline'",
            // Immagini: stessa origine + data URI (avatar base64)
            "img-src 'self' data: blob:",
            // Font: stessa origine
            "font-src 'self'",
            // Connessioni API: stessa origine + API backend
            "connect-src 'self' " + (process.env.NEXT_PUBLIC_API_BASE_URL || ""),
            // Worker: stessa origine
            "worker-src 'self' blob:",
            // Frame ancestors: nessuno (equivalente a X-Frame-Options DENY)
            "frame-ancestors 'none'",
            // Form action: stessa origine
            "form-action 'self'",
            // Base URI: stessa origine
            "base-uri 'self'",
        ].join("; "),
    },
];

const nextConfig = {
    reactStrictMode: true,
    poweredByHeader: false,

    // Info build (menu mobile: v{versione} · build #{commit})
    // NEXT_PUBLIC_COMMIT_SHA arriva dall'ambiente, se definita
    env: {
        NEXT_PUBLIC_APP_VERSION: require("./package.json").version,
    },

    async headers() {
        return [
            {
                // Applica gli header a tutte le route
                source: "/(.*)",
                headers: securityHeaders,
            },
        ];
    },

    experimental: {
        scrollRestoration: true,
        optimizePackageImports: ["lucide-react"],
    },

    productionBrowserSourceMaps: false,
    typescript: { ignoreBuildErrors: false },

    images: { unoptimized: true },

    skipTrailingSlashRedirect: true,

    // Turbopack: nessun alias o regola custom
    turbopack: {
    },

    // Nota: niente sezione `webpack` → evita il warning con Turbopack
};

module.exports = nextConfig;
