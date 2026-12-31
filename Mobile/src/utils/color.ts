type Rgb = [number, number, number];

function hexToRgb(hex?: string | null): Rgb | null {
    const h = (hex ?? '').replace('#', '').trim();
    const full = h.length === 3 ? h.replace(/./g, '$&$&') : h;
    if (!/^[0-9a-f]{6}$/i.test(full)) return null;
    const int = parseInt(full, 16);
    return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function luminance(rgb: Rgb): number {
    const [r, g, b] = rgb.map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Luminanza minima per un contrasto di circa 4,5:1 sulle card scure
const MIN_LUMINANCE = 0.26;

// Schiarisce verso il bianco i colori categoria troppo scuri; gli altri restano invariati
export function readableColor(hex: string | null | undefined, fallback: string): string {
    const rgb = hexToRgb(hex);
    if (!rgb) return fallback;
    let out = rgb;
    for (let mix = 0; luminance(out) < MIN_LUMINANCE; ) {
        mix += 0.05;
        out = rgb.map((v) => Math.round(v + (255 - v) * mix)) as Rgb;
    }
    return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function withAlpha(hex: string, alpha: number): string {
    const rgb = hexToRgb(hex);
    return rgb ? `rgba(${rgb.join(',')},${alpha})` : hex;
}
