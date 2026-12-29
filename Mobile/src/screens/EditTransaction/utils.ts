export function eur(n: number): string {
    try {
        return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n);
    } catch {
        return `€ ${( +n || 0).toFixed(2)}`;
    }
}

// Accetta "12.50", "12,50" e "1.234,56". Con entrambi i separatori il decimale è l'ultimo;
// con il solo punto vale come migliaia solo se separa gruppi di 3 cifre ("1.234", "1.234.567").
export function parseAmount(input: string): number {
    const s = String(input ?? '').trim().replace(/[\s€]/g, '');
    if (!/^[+-]?[\d.,]+$/.test(s)) return NaN;

    const lastDot = s.lastIndexOf('.');
    const lastComma = s.lastIndexOf(',');
    let normalized: string;
    if (lastDot !== -1 && lastComma !== -1) {
        const decimal = lastDot > lastComma ? '.' : ',';
        const thousands = decimal === '.' ? ',' : '.';
        normalized = s.split(thousands).join('').replace(decimal, '.');
    } else if (lastComma !== -1) {
        normalized = s.split('.').join('').replace(',', '.');
    } else if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) {
        normalized = s.split('.').join('');
    } else {
        normalized = s;
    }

    const num = Number(normalized);
    return Number.isFinite(num) ? num : NaN;
}

export function fmtDate(iso: string): string {
    try {
        return new Date(iso).toLocaleString('it-IT');
    } catch {
        return iso;
    }
}

function hexToRgb(hex?: string): { r: number; g: number; b: number } | null {
    if (!hex) return null;
    const h = hex.replace('#', '').trim();
    const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    const int = parseInt(n, 16);
    if (Number.isNaN(int) || n.length !== 6) return null;
    return { r: (int >> 16) & 255, g: (int >> 8) & 255, b: int & 255 };
}

export function tintFromHex(hex?: string, alpha = 0.12, fallback = 'rgba(255,255,255,0.06)') {
    const rgb = hexToRgb(hex);
    return rgb ? `rgba(${rgb.r},${rgb.g},${rgb.b},${alpha})` : fallback;
}
