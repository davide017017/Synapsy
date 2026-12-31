import { asCategory } from "../categories/shape";
import type { Transaction, TxType } from "./types";

export const asTransaction = (d: any, type: TxType = d?.type): Transaction => ({
    id: Number(d?.id ?? 0),
    type,
    description: d?.description ?? "",
    amount: Number(d?.amount ?? 0),
    date: d?.date ?? "",
    category: d?.category?.id ? asCategory(d.category) : undefined,
    notes: d?.notes,
});

export const asTransactionList = (payload: any): Transaction[] =>
    (Array.isArray(payload) ? payload : Object.values(payload ?? {})).map((d: any) => asTransaction(d));
