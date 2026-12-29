import { parseAmount } from '../src/screens/EditTransaction/utils';

describe('parseAmount', () => {
    it.each([
        ['12.50', 12.5],
        ['12,50', 12.5],
        ['1.234,56', 1234.56],
        ['1,234.56', 1234.56],
        ['1.234', 1234],
        ['1.234.567,8', 1234567.8],
        ['12', 12],
        [' 12,5 ', 12.5],
        ['-3,75', -3.75],
    ])('"%s" → %d', (input, expected) => {
        expect(parseAmount(input)).toBeCloseTo(expected as number, 10);
    });

    it.each(['', 'abc', '1,2,3', '12..5'])('"%s" non è un importo valido', (input) => {
        expect(parseAmount(input)).toBeNaN();
    });
});
