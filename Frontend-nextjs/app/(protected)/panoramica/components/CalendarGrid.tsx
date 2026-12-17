"use client";

/* ╔═══════════════════════════════════════════════════════════════╗
 * ║ CalendarGrid.tsx — Calendario avanzato stile Google Calendar  ║
 * ╚═══════════════════════════════════════════════════════════════╝ */

import { useMemo, useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import type { Transaction } from "@/types/models/transaction";
import type { Ricorrenza } from "@/types/models/ricorrenza";
import type { CalendarGridProps } from "@/types";
import DayCell from "./calendar/DayCell";
import { useMediaQuery } from "usehooks-ts";
import { getCalendarGrid } from "./calendar/utils/calendarUtils";
import { buildRicorrenzeMap } from "@/utils/ricorrenzeCalendar";
import { localDateKey, anyToLocalKey } from "@/utils/date";
import { motion, AnimatePresence } from "framer-motion";
import WeekRow from "./calendar/WeekRow";
import YearDropdown from "./calendar/YearDropdown";
import { useCategories } from "@/context/CategoriesContext";

// ────────────────────────────────────────────────────────────────
// Costanti UI
// ────────────────────────────────────────────────────────────────
const monthNames = [
    "Gennaio",
    "Febbraio",
    "Marzo",
    "Aprile",
    "Maggio",
    "Giugno",
    "Luglio",
    "Agosto",
    "Settembre",
    "Ottobre",
    "Novembre",
    "Dicembre",
];
const weekDayShort = ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"];

// ╔═══════════════════════════════════════════════════════════════╗
// ║ Component                                                     ║
/* ╚═══════════════════════════════════════════════════════════════╝ */
export default function CalendarGrid({
    transactions,
    onDayClick,
    viewMonth,
    viewYear,
    onMonthChange,
    ricorrenze = [],
}: CalendarGridProps) {
    const { categories } = useCategories();

    // ── mount flag (no early return: usiamo skeleton in-place)
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    // ── media query (evita mismatch SSR)
    const isLg = useMediaQuery("(min-width: 1024px)", { initializeWithValue: false });

    // ── stato mese/anno
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const [direction, setDirection] = useState<1 | -1>(1);

    // ──────────────────────────────────────────────────────────────
    // Navigazione mesi
    // ──────────────────────────────────────────────────────────────
    const prevMonth = () => {
        if (!canGoPrev) return; // ⛔ blocco

        setDirection(-1);

        if (viewMonth === 0) {
            onMonthChange(11, viewYear - 1);
        } else {
            onMonthChange(viewMonth - 1, viewYear);
        }
    };
    const nextMonth = () => {
        setDirection(1);
        if (viewMonth === 11) {
            onMonthChange(0, viewYear + 1);
        } else {
            onMonthChange(viewMonth + 1, viewYear);
        }
    };
    const goToToday = () => {
        setDirection(1);
        onMonthChange(currentMonth, currentYear);
    };
    const isCurrentMonth = viewYear === currentYear && viewMonth === currentMonth;

    // ──────────────────────────────────────────────────────────────
    // Celle / settimane
    // ──────────────────────────────────────────────────────────────
    const { cells, weeks } = getCalendarGrid(viewYear, viewMonth, { withWeekNumbers: true });

    // ──────────────────────────────────────────────────────────────
    // Mappa data -> transazioni (chiave locale)
    // ──────────────────────────────────────────────────────────────
    const categoriesById = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
    const txByDate = useMemo(() => {
        const map = new Map<string, Transaction[]>();
        for (const tx of transactions) {
            const k = anyToLocalKey(tx.date as any);
            const arr = map.get(k);
            const category =
                tx.category ??
                (tx.category_id !== undefined ? categoriesById.get(tx.category_id) : undefined);
            const enrichedTx = category ? { ...tx, category } : tx;
            if (arr) arr.push(enrichedTx);
            else map.set(k, [enrichedTx]);
        }
        return map;
    }, [transactions, categoriesById]);

    const getTxForDate = useCallback((d: Date) => txByDate.get(localDateKey(d)) ?? [], [txByDate]);

    // ──────────────────────────────────────────────────────────────
    // Mappa data -> ricorrenze (chiave locale)
    // ──────────────────────────────────────────────────────────────
    const ricorrenzeMap = useMemo(() => {
        if (!ricorrenze?.length) return new Map<string, Ricorrenza[]>();
        const from = new Date(viewYear, viewMonth - 1, 1); // 2 mesi prima
        const to = new Date(viewYear, viewMonth + 13, 0); // 13 mesi dopo
        return buildRicorrenzeMap(ricorrenze, from, to);
    }, [ricorrenze, viewMonth, viewYear]);

    // ──────────────────────────────────────────────────────────────
    // Max importo per normalizzare barre/progress
    // ──────────────────────────────────────────────────────────────
    const visibleGridTx = useMemo(() => cells.flatMap((c) => getTxForDate(c.date)), [cells, getTxForDate]);
    const maxEntrata = Math.max(
        0,
        ...visibleGridTx.filter((t) => t.category?.type === "entrata").map((t) => +t.amount),
    );
    const maxSpesa = Math.max(0, ...visibleGridTx.filter((t) => t.category?.type === "spesa").map((t) => +t.amount));
    const maxImportoGriglia = Math.max(maxEntrata, maxSpesa, 1);

    // ──────────────────────────────────────────────────────────────
    // Animazioni (senza position absolute/relative)
    // ──────────────────────────────────────────────────────────────
    const variants = {
        enter: (dir: 1 | -1) => ({ x: dir * 50, opacity: 0 }),
        center: { x: 0, opacity: 1 },
        exit: (dir: 1 | -1) => ({ x: -dir * 50, opacity: 0 }),
    };

    // ── skeleton al primo mount (no flash SSR)
    const showSkeleton = !mounted;

    // ---------------------------
    // Min date (prima transazione)
    // ---------------------------
    const minDate = useMemo(() => {
        if (!transactions.length) return null;

        return new Date(Math.min(...transactions.map((t) => new Date(t.date as any).getTime())));
    }, [transactions]);

    const minYear = minDate?.getFullYear();
    const yearOptions = useMemo(() => {
        return [...new Set([minYear ?? viewYear, viewYear, viewYear + 1, viewYear + 2])];
    }, [minYear, viewYear]);

    const canGoPrev = useMemo(() => {
        if (!minDate) return true;

        return (
            viewYear > minDate.getFullYear() || (viewYear === minDate.getFullYear() && viewMonth > minDate.getMonth())
        );
    }, [viewYear, viewMonth, minDate]);

    // ╔═══════════════════════════════════════════════════════════════╗
    // ║ Render                                                        ║
    // ╚═══════════════════════════════════════════════════════════════╝
    return (
        <div className="space-y-2">
            {/* ── Header calendario ─────────────────────────────────── */}

            {/* ── Griglia calendario ────────────────────────────────── */}
            <div className="relative min-h-[540px]">
                {showSkeleton ? (
                    <div className="h-[370px] animate-pulse rounded-lg bg-white/5" />
                ) : (
                    <AnimatePresence custom={direction} initial={false} mode="popLayout">
                        <motion.div
                            key={`${viewYear}-${viewMonth}`}
                            custom={direction}
                            variants={variants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.18 }}
                            className={`grid auto-rows-fr gap-1 ${isLg ? "grid-cols-[auto_repeat(7,_1fr)]" : "grid-cols-1"}`}
                        >
                            {isLg
                                ? weeks!.map((week) => {
                                      const weekTx = week.days.flatMap((d) => getTxForDate(d.date));
                                      return (
                                          <WeekRow
                                              key={week.weekNumber}
                                              week={week}
                                              transactions={weekTx}
                                              maxImporto={maxImportoGriglia}
                                              onClickDay={onDayClick}
                                              ricorrenzePerGiorno={ricorrenzeMap}
                                          />
                                      );
                                  })
                                : weeks!.map((week) => (
                                      <div key={week.weekNumber} className="relative">
                                          {/* Week number overlay (non altera la griglia) */}
                                          <div className="absolute -left-3 top-1/2 w-3 -translate-y-1/2 text-right text-[9px] font-semibold opacity-60 select-none">
                                              {week.weekNumber}
                                          </div>

                                          {/* 7 giorni uguali */}
                                          <div className="grid grid-cols-7 gap-1">
                                              {week.days.map((cell) => {
                                                  const dayTx = getTxForDate(cell.date);
                                                  return (
                                                      <DayCell
                                                          key={`day-${localDateKey(cell.date)}`}
                                                          day={cell.day}
                                                          date={cell.date}
                                                          monthDelta={cell.monthDelta}
                                                          transactions={dayTx}
                                                          showWeekDay={false}
                                                          maxImporto={maxImportoGriglia}
                                                          onClickDay={onDayClick}
                                                          ricorrenzeDelGiorno={ricorrenzeMap.get(localDateKey(cell.date)) ?? []}
                                                      />
                                                  );
                                              })}
                                          </div>
                                      </div>
                                  ))}
                        </motion.div>
                    </AnimatePresence>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={prevMonth}
                        disabled={!canGoPrev}
                        className="inline-flex items-center justify-center rounded-md border px-2 py-1 hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>

                    <Calendar className="h-5 w-5 opacity-70" />
                    <h2 className="text-lg font-semibold">
                        {monthNames[viewMonth]} {viewYear}
                    </h2>

                    <button
                        type="button"
                        onClick={nextMonth}
                        className="inline-flex items-center justify-center rounded-md border px-2 py-1 hover:bg-white/5"
                        aria-label="Mese successivo"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={goToToday}
                        disabled={isCurrentMonth}
                        className="inline-flex items-center justify-center rounded-md border px-3 py-1 text-sm disabled:opacity-50"
                    >
                        Oggi
                    </button>

                    <YearDropdown
                        value={viewYear}
                        options={yearOptions} // 🔥 QUI
                        onChange={(y) => {
                            if (minYear && y < minYear) return;
                            onMonthChange(viewMonth, y);
                        }}
                    />
                </div>
            </div>

            {/* ── Header giorni (desktop) ───────────────────────────── */}
            {isLg && (
                <div className="grid grid-cols-[auto_repeat(7,_1fr)] gap-2">
                    <div /> {/* placeholder colonna numeri settimana */}
                    {weekDayShort.map((d, i) => (
                        <div key={`${i}-${d}`} className="text-xs font-semibold text-center text-gray-400 select-none">
                            {d}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

/* Descrizione: calendario mensile di Panoramica con celle e righe uniformi, senza tagliare le settimane. */
