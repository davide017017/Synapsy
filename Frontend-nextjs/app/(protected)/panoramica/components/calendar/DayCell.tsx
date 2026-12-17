"use client";

// ╔═══════════════════════════════════════════════════════╗
// ║ DayCell.tsx — Cella giorno calendario di Panoramica     ║
// ║ - Mostra contatori, icone categoria e ricorrenze        ║
// ╚═══════════════════════════════════════════════════════╝

import { Transaction } from "@/types/models/transaction";
import type { Ricorrenza } from "@/types/models/ricorrenza";
import type { DayCellProps } from "@/types";
import { eur } from "@/utils/formatCurrency";
import { toNum } from "@/lib/finance";
import { ChartNoAxesCombined } from "lucide-react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { CATEGORY_ICONS_MAP } from "@/utils/categoryOptions";
import { FiTag } from "react-icons/fi";

// ---------------------------
// Somma importi
// ---------------------------
const somma = (arr: Transaction[]) => arr.reduce((tot, t) => tot + toNum((t as any).amount), 0);

type CategoryIndicator = {
    key: string;
    categoryName: string;
    type: Transaction["type"];
    amount: number;
    icon?: NonNullable<Transaction["category"]>["icon"] | null;
    color?: string | null;
};

function CategoryBadges({ items, className }: { items: CategoryIndicator[]; className: string }) {
    if (items.length === 0) return null;
    const visibleItems = items.slice(0, items.length > 6 ? 5 : 6);
    const remaining = items.length - visibleItems.length;

    return (
        <span
            className={className}
            role="img"
            aria-label={`${items.map((item) => `${item.categoryName}, ${item.type}`).join("; ")}${
                remaining > 0 ? `; altre ${remaining} categorie` : ""
            }`}
        >
            {visibleItems.map((item, index) => {
                const Icon = item.icon ? CATEGORY_ICONS_MAP[item.icon] : undefined;
                const typeBorder = item.type === "entrata" ? "border-primary/50" : "border-red-500/50";

                return (
                    <span
                        key={item.key}
                        className="relative flex h-[18px] w-3 shrink-0 items-center justify-center"
                        style={{ zIndex: visibleItems.length - index }}
                    >
                        <span
                            className={`absolute left-1/2 top-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-[40%] border bg-[hsl(var(--c-bg))] ${typeBorder}`}
                            style={{ zIndex: 0 }}
                        />
                        {Icon ? (
                            <Icon
                                size={11}
                                color={item.color || "#9ca3af"}
                                title={`${item.categoryName} · ${item.type}`}
                                style={{ position: "relative", zIndex: 1 }}
                            />
                        ) : (
                            <FiTag
                                size={11}
                                color={item.color || "#9ca3af"}
                                title={`${item.categoryName} · ${item.type}`}
                                style={{ position: "relative", zIndex: 1 }}
                            />
                        )}
                    </span>
                );
            })}
            {remaining > 0 && (
                <span className="relative flex h-[18px] w-3 shrink-0 items-center justify-center">
                    <span
                        className="absolute left-1/2 top-1/2 flex h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[40%] border border-foreground/40 bg-[hsl(var(--c-bg))] font-mono text-[7px] font-semibold"
                        title={`${remaining} categorie non mostrate`}
                        style={{ zIndex: visibleItems.length + 1 }}
                    >
                        <span style={{ position: "relative", zIndex: items.length + 1 }}>+{remaining}</span>
                    </span>
                </span>
            )}
        </span>
    );
}

// ---------------------------
// Component
// ---------------------------
export default function DayCell({
    day,
    date,
    monthDelta,
    transactions,
    showWeekDay,
    onClickDay,
    ricorrenzeDelGiorno,
}: DayCellProps) {
    // ---------------------------
    // Today / styles
    // ---------------------------
    const now = new Date();
    const isToday =
        date.getDate() === now.getDate() &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear();

    const isWeekend = date.getDay() === 0 || date.getDay() === 6;

    const opacity = monthDelta === 0 ? "" : "opacity-40";
    const border =
        isToday && monthDelta === 0
            ? "border-2 border-primary rounded-xl"
            : isWeekend
              ? "border-2 border-[hsl(var(--c-warning)/0.55)] rounded-xl"
              : "border border-primary/40 rounded-sm";
    const todayClass =
        isToday && monthDelta === 0
            ? "ring-2 ring-primary/40 ring-offset-2 ring-offset-bg animate-[pulse_2.5s_ease-in-out_infinite]"
            : "";

    // ---------------------------
    // Weekday label
    // ---------------------------
    const weekDays = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];
    const weekDayLabel = weekDays[date.getDay() === 0 ? 6 : date.getDay() - 1];

    // ---------------------------
    // Tx data
    // ---------------------------
    const entrate = transactions.filter((t) => t.type === "entrata");
    const spese = transactions.filter((t) => t.type === "spesa");

    const totaleEntrate = somma(entrate);
    const totaleSpese = somma(spese);
    const txCount = transactions.length;
    const hasLeadingZero = day < 10;

    // ---------------------------
    // Icone uniche per categoria e tipo effettivo del movimento
    // ---------------------------
    const categoryIndicators = Array.from(
        transactions.reduce((items, transaction) => {
            const categoryId = transaction.category?.id ?? transaction.category_id ?? null;
            const categoryName = transaction.category?.name ?? "Senza categoria";
            const categoryKey = categoryId !== null
                ? `id:${categoryId}`
                : `name:${categoryName.trim().toLowerCase()}`;
            const key = `${categoryKey}:${transaction.type}`;
            const existing = items.get(key);

            if (existing) {
                existing.amount += Math.abs(toNum(transaction.amount));
            } else {
                items.set(key, {
                    key,
                    categoryName,
                    type: transaction.type,
                    amount: Math.abs(toNum(transaction.amount)),
                    icon: transaction.category?.icon,
                    color: transaction.category?.color,
                });
            }

            return items;
        }, new Map<string, CategoryIndicator>()).values(),
    ).sort(
        (a, b) =>
            b.amount - a.amount ||
            a.categoryName.localeCompare(b.categoryName, "it") ||
            a.key.localeCompare(b.key),
    );

    // ---------------------------
    // Tooltip
    // ---------------------------
    const tooltip =
        txCount === 0
            ? ""
            : `Entrate: ${entrate.length} (${eur(totaleEntrate)})\nSpese: ${spese.length} (${eur(totaleSpese)})`;

    // ---------------------------
    // Render
    // ---------------------------
    return (
        <div
            className={`
                ${isToday && monthDelta === 0 ? "bg-primary/15" : "bg-gradient-to-b from-white/5 to-black/20"} w-full
                ${opacity} ${border} ${todayClass}
                transition-all duration-150
                ${onClickDay ? "cursor-pointer" : "cursor-default"}

                /* Mobile: griglia a sette colonne, altezza uniforme */
                px-1.5 pt-1.5 pb-0 h-[94px] min-w-0

                /* Desktop layout baseline */
                sm:p-2 sm:h-[136px]
            `}
            title={tooltip}
            onClick={() => onClickDay?.(date, transactions, ricorrenzeDelGiorno ?? [])}
        >
            {/* ======================================================
                MOBILE (default): layout compatto per 7 colonne
               ====================================================== */}
            <div className="sm:hidden">
                {/* Header riga */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                        {showWeekDay && <span className="text-[9px] opacity-60">{weekDayLabel}</span>}
                        <span className="text-base font-bold leading-none tracking-wide font-mono">
                            {hasLeadingZero && <span className="text-ink-mute opacity-40">0</span>}
                            <span>{day}</span>
                        </span>
                    </div>
                    {/* Mini TX */}
                    <div className="flex flex-col items-center text-[9px] font-semibold opacity-70">
                        <span className="text-[8px] font-semibold">{txCount}</span>
                        <ChartNoAxesCombined className="w-2.5 h-2.5 opacity-70" />
                    </div>{" "}
                </div>

                {/* Mini stats */}
                <div className="mt-1 flex items-center justify-between text-[9px] font-semibold">
                    <span className="flex items-center text-primary">
                        <ArrowUp className="w-2.5 h-2.5" />
                        {entrate.length}
                    </span>

                    <span className="flex items-center text-orange-400">
                        <ArrowDown className="w-2.5 h-2.5" />
                        {spese.length}
                    </span>
                </div>

                <CategoryBadges
                    items={categoryIndicators}
                    className="relative left-1/2 mx-0 mt-1 flex w-[calc(100%+0.5rem)] max-w-[39px] min-w-0 -translate-x-1/2 flex-wrap justify-center gap-y-0.5 max-[363px]:max-w-[36px] max-[349px]:max-w-[24px]"
                />

                {/* Mini indicatori ricorrenze */}
                {ricorrenzeDelGiorno && ricorrenzeDelGiorno.length > 0 && (
                    <div className="flex items-center gap-0.5 mt-0.5 flex-wrap">
                        {ricorrenzeDelGiorno.slice(0, 3).map((r) => (
                            <span
                                key={r.id}
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: r.category_color || "#888" }}
                                title={r.nome}
                            />
                        ))}
                        {ricorrenzeDelGiorno.length > 3 && (
                            <span className="text-[7px] text-foreground/40 font-mono">
                                +{ricorrenzeDelGiorno.length - 3}
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* ======================================================
                DESKTOP (sm+): mantiene il tuo layout 2 colonne
               ====================================================== */}
            <div className="hidden h-full sm:grid grid-cols-[1.1fr_1fr] gap-2">
                {/* ==== SINISTRA: Info giorno ==== */}
                <div className="flex h-full flex-col justify-between">
                    <div className="flex items-center gap-1">
                        {showWeekDay && <span className="text-[9px] text-gray-400">{weekDayLabel}</span>}
                        <span className="text-2xl font-bold leading-none tracking-wide font-mono">
                            {hasLeadingZero && <span className="text-ink-mute opacity-40">0</span>}
                            <span>{day}</span>
                        </span>

                        {isToday && monthDelta === 0 && (
                            <span className="ml-1.5 px-2 py-0.5 rounded-md bg-primary text-bg text-[11px] font-extrabold tracking-widest animate-pulse shadow-lg shadow-primary/50">
                                OGGI
                            </span>
                        )}
                    </div>

                    <div className="mt-auto text-[10px] font-medium leading-4 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                            <ChartNoAxesCombined className="w-3 h-3 opacity-70" />
                            <span>{txCount}</span>
                        </div>

                        <div>
                            <span className="flex items-center gap-1 text-primary whitespace-nowrap">
                                <ArrowUp className="w-3 h-3" />
                                {entrate.length}
                            </span>
                        </div>

                        <div>
                            <span className="flex items-center gap-1 text-orange-400 whitespace-nowrap">
                                <ArrowDown className="w-3 h-3" />
                                {spese.length}
                            </span>
                        </div>
                    </div>

                    {ricorrenzeDelGiorno && ricorrenzeDelGiorno.length > 0 && (
                        <div className="flex flex-col gap-0.5 mt-1">
                            {ricorrenzeDelGiorno.slice(0, 2).map((r) => (
                                <div key={r.id} className="flex items-center gap-1 min-w-0">
                                    <span
                                        className="w-1.5 h-1.5 rounded-full shrink-0"
                                        style={{ backgroundColor: r.category_color || "#888" }}
                                    />
                                    <span className="font-mono text-[8px] text-foreground/50 truncate">
                                        {r.importo.toFixed(0)}€
                                    </span>
                                </div>
                            ))}
                            {ricorrenzeDelGiorno.length > 2 && (
                                <span className="text-[7px] text-foreground/35 font-mono">
                                    +{ricorrenzeDelGiorno.length - 2}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* ==== DESTRA: Icone e totali ==== */}
                <div className="flex min-w-0 flex-col items-center justify-start gap-1">
                    <CategoryBadges
                        items={categoryIndicators}
                        className="flex w-full min-w-0 flex-wrap justify-center gap-y-0.5"
                    />
                    {entrate.length > 0 && (
                        <span className="flex items-center gap-0.5 whitespace-nowrap text-[8px] font-semibold text-primary">
                            <ArrowUp className="h-2.5 w-2.5" />
                            {eur(totaleEntrate)}
                        </span>
                    )}

                    {spese.length > 0 && (
                        <span className="flex items-center gap-0.5 whitespace-nowrap text-[8px] font-semibold text-orange-400">
                            <ArrowDown className="h-2.5 w-2.5" />
                            {eur(totaleSpese)}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}

/* ===================================================
File: DayCell.tsx
Scopo: renderizza una cella giorno del calendario di Panoramica.
Come: usa altezze uniformi e mostra contatori, badge categoria/tipo e ricorrenze.
=================================================== */
