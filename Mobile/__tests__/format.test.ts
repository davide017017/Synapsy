import { dayKey, formatDate, formatEur, formatSigned, fromDayKey } from '../src/utils/format';
import { readableColor } from '../src/utils/color';
import { validateTransaction } from '../src/features/transactions/validation';

describe('formatEur', () => {
    it.each([
        [1691, '1.691,00 €'],
        [1234567.891, '1.234.567,89 €'],
        [94.1, '94,10 €'],
        [0, '0,00 €'],
        [-1500.5, '-1.500,50 €'],
        [-0.001, '0,00 €'],
        [NaN, '0,00 €'],
    ])('%d → %s', (value, expected) => {
        expect(formatEur(value).replace('\u00a0', ' ')).toBe(expected);
    });

    it('mette il segno in base al tipo', () => {
        expect(formatSigned('spesa', 5).replace(/\u00a0/g, ' ')).toBe('− 5,00 €');
        expect(formatSigned('entrata', 5).replace(/\u00a0/g, ' ')).toBe('+ 5,00 €');
    });
});

describe('date locali', () => {
    it('non cambiano giorno vicino a mezzanotte', () => {
        expect(dayKey(new Date(2026, 11, 5, 0, 5))).toBe('2026-12-05');
        expect(dayKey(new Date(2026, 11, 5, 23, 55))).toBe('2026-12-05');
        expect(dayKey(fromDayKey('2026-03-29'))).toBe('2026-03-29');
    });

    it('si mostrano leggendo il giorno dal testo', () => {
        expect(formatDate('2026-12-05T00:00:00.000000Z')).toBe('05/12/2026');
        expect(formatDate('2026-12-05')).toBe('05/12/2026');
        expect(formatDate(undefined)).toBe('—');
    });
});

describe('readableColor', () => {
    it('schiarisce solo i colori scuri', () => {
        expect(readableColor('#262693', '#fff')).not.toBe('#262693');
        expect(readableColor('#8a1022', '#fff')).not.toBe('#8a1022');
        expect(readableColor('#f39c12', '#fff')).toBe('#f39c12');
        expect(readableColor('#000', '#fff')).toMatch(/^#[0-9a-f]{6}$/);
        expect(readableColor(undefined, '#abcdef')).toBe('#abcdef');
    });
});

describe('validateTransaction', () => {
    const valid = { description: 'Pane', amount: '3,50', category_id: 1 };

    it('accetta dati validi', () => expect(validateTransaction(valid)).toEqual({}));

    it('segnala i campi mancanti', () => {
        expect(Object.keys(validateTransaction({ description: ' ', amount: '' })).sort()).toEqual([
            'amount',
            'category_id',
            'description',
        ]);
    });

    it.each(['0', '0,001', '1000000', '1,2,3'])('rifiuta l’importo "%s"', (amount) => {
        expect(validateTransaction({ ...valid, amount })).toHaveProperty('amount');
    });
});
