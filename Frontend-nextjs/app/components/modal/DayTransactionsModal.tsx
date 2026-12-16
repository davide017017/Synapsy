"use client";

import Dialog from "@/app/components/ui/Dialog";
import { Pencil, Trash2, ArrowUpCircle, ArrowDownCircle, Calendar, Calculator, RefreshCw } from "lucide-react";
import { Transaction } from "@/types/models/transaction";
import type { Ricorrenza } from "@/types/models/ricorrenza";
import { useTransactions } from "@/context/TransactionsContext";
import { CATEGORY_ICONS_MAP } from "@/utils/categoryOptions";
import { toDateInputValue } from "@/utils/date";
import { eur } from "@/utils/formatCurrency";
import { toNum } from "@/lib/finance";
import { FiTag } from "react-icons/fi";
import { motion } from "framer-motion";

export type DayTransactionsModalProps = {
    open: boolean;
    onClose: () => void;
    date: Date;
    transactions: Transaction[];
    ricorrenze?: Ricorrenza[];
};

export default function DayTransactionsModal({
    open,
    onClose,
    date,
    transactions,
    ricorrenze,
}: DayTransactionsModalProps) {
    const { openModal, remove } = useTransactions();

    // Suddividi per tipo e calcola totali
    const entrate = transactions.filter((t) => t.category?.type === "entrata");
    const spese = transactions.filter((t) => t.category?.type === "spesa");
    const somma = (arr: Transaction[]) => arr.reduce((tot, t) => tot + toNum((t as any).amount), 0);
    const totalEntrate = somma(entrate);
    const totalSpese = somma(spese);
    const orderedTransactions = [...transactions].sort(
        (a, b) => Math.abs(toNum(b.amount)) - Math.abs(toNum(a.amount)),
    );

    const isoDate = toDateInputValue(date);
    const label = date.toLocaleDateString("it-IT", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    return (
        <Dialog open={open} onClose={onClose}>
            <div className="w-full bg-bg rounded-2xl text-text border border-bg-elevate shadow-lg flex flex-col items-center px-0 py-0">
                {/* ===== Header centrato con tabella totali ===== */}
                <div className="w-full flex flex-col items-center py-6 border-b border-bg-elevate mb-1">
                    {/* Data evidenziata */}
                    <div className="flex items-center gap-2 mb-2">
                        <Calendar className="text-primary" size={22} />
                        <h2 className="text-2xl font-bold capitalize text-primary text-center tracking-tight">
                            {label}
                        </h2>
                    </div>
                    {/* Tabella totali compatta */}
                    <div className="w-full max-w-[330px] mx-auto">
                        <table className="w-full text-base text-center">
                            <tbody>
                                <tr>
                                    <td className="py-1 px-2">
                                        <div className="flex items-center justify-center gap-1 text-primary">
                                            <ArrowUpCircle size={18} />
                                            <span className="font-semibold">Entrate</span>
                                        </div>
                                    </td>
                                    <td className="py-1 px-2">
                                        <div className="flex items-center justify-center gap-1 text-orange-500">
                                            <ArrowDownCircle size={18} />
                                            <span className="font-semibold">Spese</span>
                                        </div>
                                    </td>
                                    <td className="py-1 px-2">
                                        <div className="flex items-center justify-center gap-1 text-muted-foreground">
                                            <Calculator size={17} />
                                            <span className="font-semibold">Totale</span>
                                        </div>
                                    </td>
                                </tr>
                                <tr className="text-lg font-bold">
                                    <td className="text-primary">+{eur(totalEntrate)}</td>
                                    <td className="text-orange-500">-{eur(totalSpese)}</td>
                                    <td className="text-primary">{eur(totalEntrate - totalSpese)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* ===== Lista transazioni ===== */}
                <ul className="w-full px-0 py-2 max-h-[44vh] overflow-y-auto flex flex-col items-center">
                    {orderedTransactions.length > 0 ? (
                        orderedTransactions.map((t, index) => {
                            // Prendi icona e colore categoria (fallback icona generica)
                            const iconKey = t.category?.icon as keyof typeof CATEGORY_ICONS_MAP;
                            const IconComp = iconKey && CATEGORY_ICONS_MAP[iconKey];
                            const catColor = t.category?.color || "#ccc";
                            return (
                                <li
                                    key={`${t.id}-${t.date ?? "nodate"}-${index}`}
                                    className="w-[95%] flex items-center justify-between gap-2 p-2 my-1 bg-bg-elevate rounded-xl border border-bg-soft"
                                >
                                    {/* Icona categoria */}
                                    <div className="flex-shrink-0 mr-2 flex items-center">
                                        {IconComp ? (
                                            <IconComp size={22} color={catColor} className="drop-shadow" />
                                        ) : (
                                            <FiTag size={22} className="text-muted-foreground" />
                                        )}
                                    </div>
                                    {/* Descrizione + categoria */}
                                    <div className="flex-1 min-w-0">
                                        <div className="font-semibold truncate">{t.description}</div>
                                        <div className="text-xs text-text-secondary capitalize">
                                            {t.category?.name || "Nessuna categoria"}
                                        </div>
                                    </div>
                                    {/* Importo + azioni */}
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                        <span
                                            className={`text-sm font-semibold ${
                                                t.category?.type === "entrata" ? "text-primary" : "text-orange-500"
                                            }`}
                                        >
                                            {(() => {
                                                const amount = toNum((t as any).amount);
                                                return eur(amount);
                                            })()}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                onClose();
                                                openModal(t);
                                            }}
                                            className="p-1 rounded hover:bg-primary/10 text-primary transition"
                                            title="Modifica"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => remove(t.id)}
                                            className="p-1 rounded hover:bg-danger/10 text-danger transition"
                                            title="Elimina"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </li>
                            );
                        })
                    ) : (
                        <li className="w-full text-center text-sm text-text-secondary py-7">Nessuna transazione</li>
                    )}
                </ul>

                {/* ===== Ricorrenze previste ===== */}
                {ricorrenze && ricorrenze.length > 0 && (
                    <div className="w-[95%] mt-3 border-t border-white/10 pt-3">
                        <div
                            className="text-[10px] font-mono uppercase tracking-wide
                    text-foreground/40 mb-2 flex items-center gap-1"
                        >
                            <RefreshCw size={10} />
                            RICORRENTI PREVISTE
                        </div>
                        <ul className="space-y-1">
                            {ricorrenze.map((r) => (
                                <li key={r.id} className="flex items-center gap-2 text-xs">
                                    <span
                                        className="w-2 h-2 rounded-full shrink-0"
                                        style={{ backgroundColor: r.category_color ?? "#888" }}
                                    />
                                    <span className="flex-1 font-mono text-foreground/70 truncate">{r.nome}</span>
                                    <span className="font-mono font-bold text-foreground/60 text-[11px]">
                                        {r.type === "entrata" ? "+" : "–"}
                                        {r.importo.toFixed(2)} €
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* ===== Azione: nuova transazione ===== */}
                <div className="w-full flex justify-center gap-3 border-t border-bg-elevate py-4">
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            openModal(null, isoDate, "entrata");
                        }}
                        className="flex items-center gap-2 px-3 py-2 bg-primary-dark text-bg rounded-xl shadow hover:opacity-90 transition text-sm font-semibold active:scale-100"
                    >
                        <ArrowUpCircle size={18} /> Aggiungi entrata
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            openModal(null, isoDate, "spesa");
                        }}
                        className="flex items-center gap-2 px-3 py-2 bg-orange-500 text-bg rounded-xl shadow hover:opacity-90 transition text-sm font-semibold active:scale-100"
                    >
                        <ArrowDownCircle size={18} /> Aggiungi spesa
                    </button>
                </div>
            </div>
        </Dialog>
    );
}
