import { parseAmount } from '../../utils/format';

export type FormErrors = Record<string, string>;

const MAX_AMOUNT = 999999.99; // limite del backend

// Stessi messaggi della PWA
export function validateTransaction(v: { description: string; amount: string; category_id?: number }): FormErrors {
    const errors: FormErrors = {};
    const amount = Math.round(parseAmount(v.amount) * 100) / 100;
    if (!v.category_id) errors.category_id = 'Seleziona una categoria';
    if (!v.description.trim()) errors.description = 'La descrizione è obbligatoria';
    if (!(amount > 0)) errors.amount = 'L’importo deve essere maggiore di 0';
    else if (amount > MAX_AMOUNT) errors.amount = 'L’importo massimo è 999.999,99 €';
    return errors;
}
