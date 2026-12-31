import { api } from "@/lib/api";
import { asTransaction, asTransactionList } from "./shape";
import type { Transaction, TxType } from "./types";

const basePath = (type: TxType) => (type === "spesa" ? "/spese" : "/entrate");

export type TxPayload = {
    description: string;
    amount: number;
    date: string; // YYYY-MM-DD
    category_id: number;
    notes: string | null;
};

// Tutti i movimenti, come nella PWA. La risposta non contiene le note: vedi getTransaction
export async function listTransactions(): Promise<Transaction[]> {
    const r = await api.get("/financialoverview", { params: { sort: "-date" } });
    return asTransactionList(r.data);
}

export async function getTransaction(id: number, type: TxType): Promise<Transaction> {
    const r = await api.get(`${basePath(type)}/${id}`);
    return asTransaction(r.data, type);
}

export async function createTransaction(type: TxType, payload: TxPayload): Promise<void> {
    await api.post(basePath(type), payload);
}

export async function updateTransaction(tx: Transaction, type: TxType, payload: TxPayload): Promise<void> {
    if (type === tx.type) {
        await api.put(`${basePath(type)}/${tx.id}`, payload);
        return;
    }
    // Spese ed entrate sono risorse diverse: prima si crea la nuova, poi si elimina la vecchia,
    // così un errore non fa perdere il movimento
    const created = await api.post(basePath(type), payload);
    try {
        await deleteTransaction(tx.id, tx.type);
    } catch (e) {
        await deleteTransaction(created.data.id, type).catch(() => undefined);
        throw e;
    }
}

export async function deleteTransaction(id: number, type: TxType): Promise<void> {
    await api.delete(`${basePath(type)}/${id}`);
}
