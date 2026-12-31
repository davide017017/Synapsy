export type Day = { date: Date; inMonth: boolean };

export function monthMatrix(year: number, month: number): Day[][] {
    const first = new Date(year, month, 1);
    const start = new Date(first);
    const weekday = (first.getDay() + 6) % 7; // lun=0
    start.setDate(start.getDate() - weekday);
    const weeks: Day[][] = [];
    // Solo le settimane che contengono giorni del mese
    const count = Math.ceil((weekday + new Date(year, month + 1, 0).getDate()) / 7);
    for (let w = 0; w < count; w++) {
        const week: Day[] = [];
        for (let d = 0; d < 7; d++) {
            const cur = new Date(start);
            cur.setDate(start.getDate() + w * 7 + d);
            week.push({ date: cur, inMonth: cur.getMonth() === month });
        }
        weeks.push(week);
    }
    return weeks;
}

// YYYY-MM-DD nel fuso locale (toISOString sposterebbe il giorno in UTC)
export function dayKey(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isSameDay(a: Date, b: Date) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
