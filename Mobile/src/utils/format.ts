// Formati unici per importi e date, indipendenti dal supporto Intl del motore JS

// 1691 → "1.691,00 €"
export function formatEur(value: number): string {
    const n = Number.isFinite(value) ? value : 0;
    const [int, dec] = Math.abs(n).toFixed(2).split('.');
    const sign = n < 0 && Number(`${int}.${dec}`) !== 0 ? '-' : '';
    return `${sign}${int.replace(/\B(?=(\d{3})+$)/g, '.')},${dec}\u00a0€`;
}

export function formatSigned(type: 'entrata' | 'spesa', amount: number): string {
    return `${type === 'spesa' ? '−' : '+'}\u00a0${formatEur(amount)}`;
}

const pad = (n: number) => String(n).padStart(2, '0');

// Giorno locale come YYYY-MM-DD (toISOString lo sposterebbe in UTC)
export function dayKey(d: Date): string {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Mezzogiorno locale: nessun cambio di giorno con fuso orario o ora legale
export function fromDayKey(key: string): Date {
    const [y, m, d] = key.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d, 12);
}

// "2026-12-05…" → "05/12/2026", leggendo il giorno dal testo senza conversioni
export function formatDate(date?: string | null): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(date ?? '');
    return match ? `${match[3]}/${match[2]}/${match[1]}` : '—';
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
