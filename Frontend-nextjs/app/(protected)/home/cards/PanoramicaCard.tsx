// app/(protected)/home/cards/PanoramicaCard.tsx
// ======================================================================
// Card calendario Home mobile: striscia della settimana corrente,
// espandibile al mese intero (tap su "MESE" o swipe giù), con le
// statistiche transazioni in griglia. Tap su un giorno → modale giorno.
// ======================================================================

"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useTransactions } from "@/context/TransactionsContext";
import { useCategories } from "@/context/CategoriesContext";
import { useRicorrenze } from "@/context/RicorrenzeContext";
import { isThisWeek, isThisMonth, isThisYear, localDateKey, anyToLocalKey } from "@/utils/date";
import { buildRicorrenzeMap } from "@/utils/ricorrenzeCalendar";
import DayTransactionsModal from "@/app/components/modal/DayTransactionsModal";
import type { Transaction } from "@/types/models/transaction";
import type { UpcomingEntry } from "@/lib/api/upcomingApi";
import { CATEGORY_ICONS_MAP } from "@/utils/categoryOptions";
import { FiTag } from "react-icons/fi";
import { HOME_CARD, HOME_SERIF, HOME_TITLE } from "../homeStyles";

const MONTHS_IT = [
  "Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno",
  "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre",
];

const DAY_INITIALS = ["L", "M", "M", "G", "V", "S", "D"];

const SWIPE_THRESHOLD = 40;

type MovementType = "entrata" | "spesa";

type DayIndicator = {
  key: string;
  categoryId: number | null;
  categoryName: string;
  type: MovementType;
  amount: number;
  icon?: string | null;
  color?: string | null;
  upcomingExpense: boolean;
};

function DayIndicators({ items, limit }: { items: DayIndicator[]; limit: number }) {
  if (items.length === 0) return <span className="h-3.5" aria-hidden="true" />;

  const visible = items.slice(0, limit);
  const income = items.find((item) => item.type === "entrata");
  const expense = items.find((item) => item.type === "spesa");
  if (income && expense && visible.length > 1) {
    if (!visible.some((item) => item.type === "entrata")) visible[visible.length - 1] = income;
    if (!visible.some((item) => item.type === "spesa")) visible[visible.length - 1] = expense;
    visible.sort((a, b) => b.amount - a.amount || a.key.localeCompare(b.key));
  }
  const remaining = items.length - visible.length;

  return (
    <span
      className="flex h-3.5 items-center justify-center whitespace-nowrap"
      role="img"
      aria-label={items
        .map((item) => `${item.categoryName}, ${item.type}`)
        .join("; ")}
    >
      <span className="flex shrink-0 items-center -space-x-1.5">
        {visible.map((item, index) => {
          const Icon = item.icon
            ? CATEGORY_ICONS_MAP[item.icon as keyof typeof CATEGORY_ICONS_MAP]
            : undefined;
          const typeBorder = item.type === "entrata" ? "border-primary/50" : "border-red-500/50";
          const iconColor = item.color || "#9ca3af";

          return (
            <span
              key={item.key}
              className={`relative inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border bg-[hsl(var(--c-bg))] ${typeBorder}`}
              style={{ zIndex: visible.length - index }}
              title={`${item.categoryName} · ${item.type}${item.upcomingExpense ? " · in arrivo" : ""}`}
            >
              {Icon ? (
                <Icon size={10} color={iconColor} />
              ) : (
                <FiTag size={10} color={iconColor} />
              )}
              {item.upcomingExpense && (
                <span className="absolute -right-0.5 -top-0.5 h-1 w-1 rounded-full bg-red-500" />
              )}
            </span>
          );
        })}
      </span>
      {remaining > 0 && <span className="ml-0.5 shrink-0 font-mono text-[8px] leading-none">+{remaining}</span>}
    </span>
  );
}

export default function PanoramicaCard({ upcoming }: { upcoming: UpcomingEntry[] }) {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const todayKey = localDateKey(today);

  const { transactions, loading } = useTransactions();
  const { categories } = useCategories();
  const { ricorrenze } = useRicorrenze();
  const [expanded, setExpanded] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // ── Settimana corrente da lunedì ──
  const mondayDate = today.getDate() - ((today.getDay() + 6) % 7);
  const week = Array.from({ length: 7 }, (_, i) => new Date(year, month, mondayDate + i));

  // ── Mese corrente ──
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];

  // ── Transazioni per giorno (stessa chiave locale di Panoramica/CalendarGrid) ──
  const txByDate = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    for (const t of transactions) {
      if (!t.date) continue;
      const key = anyToLocalKey(t.date);
      const arr = map.get(key);
      if (arr) arr.push(t);
      else map.set(key, [t]);
    }
    return map;
  }, [transactions]);

  // ── Ricorrenze previste: settimana + mese visibili (la settimana può scavalcare il mese) ──
  const ricorrenzeMap = useMemo(() => {
    const from = new Date(Math.min(new Date(year, month, mondayDate).getTime(), new Date(year, month, 1).getTime()));
    const to = new Date(Math.max(new Date(year, month, mondayDate + 6).getTime(), new Date(year, month + 1, 0).getTime()));
    return buildRicorrenzeMap(ricorrenze, from, to);
  }, [ricorrenze, year, month, mondayDate]);

  // ── Icone categoria per giorno, deduplicate per categoria e tipo ──
  const indicatorsByDate = useMemo(() => {
    const grouped = new Map<string, Map<string, DayIndicator>>();
    const add = (dateKey: string, indicator: Omit<DayIndicator, "key">) => {
      let day = grouped.get(dateKey);
      if (!day) {
        day = new Map<string, DayIndicator>();
        grouped.set(dateKey, day);
      }

      const categoryKey = indicator.categoryId !== null
        ? `id:${indicator.categoryId}`
        : `name:${indicator.categoryName.trim().toLowerCase()}`;
      const key = `${categoryKey}:${indicator.type}`;
      const existing = day.get(key);
      if (existing) {
        existing.upcomingExpense ||= indicator.upcomingExpense;
        existing.amount += indicator.amount;
      } else {
        day.set(key, { ...indicator, key });
      }
    };

    for (const [key, txs] of txByDate) {
      for (const t of txs) {
        const category = t.category ?? categories.find((candidate) => candidate.id === t.category_id);
        const categoryName = category?.name ?? "Senza categoria";
        add(key, {
          categoryId: category?.id ?? null,
          categoryName,
          type: t.type,
          amount: Math.abs(t.amount),
          icon: category?.icon,
          color: category?.color,
          upcomingExpense: false,
        });
      }
    }

    for (const u of upcoming) {
      const key = anyToLocalKey(u.date);
      const matchingTransactionCategory = (txByDate.get(key) ?? [])
        .map((t) => t.category ?? categories.find((candidate) => candidate.id === t.category_id))
        .find((category) => category?.name === u.category_name && category.type === u.type);
      const category = categories.find(
        (candidate) => candidate.name === u.category_name && candidate.type === u.type,
      ) ?? matchingTransactionCategory;

      add(key, {
        categoryId: category?.id ?? null,
        categoryName: category?.name ?? u.category_name ?? "Senza categoria",
        type: u.type,
        amount: Math.abs(u.amount),
        icon: category?.icon,
        color: category?.color,
        upcomingExpense: u.type === "spesa",
      });
    }

    return new Map(
      Array.from(grouped, ([dateKey, items]) => [
        dateKey,
        Array.from(items.values()).sort((a, b) =>
          b.amount - a.amount ||
          a.categoryName.localeCompare(b.categoryName, "it") ||
          a.key.localeCompare(b.key),
        ),
      ]),
    );
  }, [txByDate, upcoming, categories]);

  // ── Statistiche transazioni (stessa logica di TransazioniCard) ──
  const stats = useMemo(() => [
    { label: "totali", value: transactions.length },
    { label: "sett.", value: transactions.filter((t) => isThisWeek(t.date)).length },
    { label: "mese", value: transactions.filter((t) => isThisMonth(t.date)).length },
    { label: "anno", value: transactions.filter((t) => isThisYear(t.date)).length },
  ], [transactions]);

  // ── Swipe verticale: giù apre il mese, su lo richiude ──
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dy) < SWIPE_THRESHOLD || Math.abs(dy) < Math.abs(dx)) return;
    setExpanded(dy > 0);
  };

  const selectedKey = selectedDate ? localDateKey(selectedDate) : "";

  return (
    <>
      <div className={`${HOME_CARD} flex flex-col gap-2`} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {/* Statistiche transazioni: una riga, 4 voci distribuite, contatore "tech" + etichetta accanto */}
        <Link href="/transazioni" className="flex items-baseline justify-between whitespace-nowrap">
          {stats.map(({ label, value }) => (
            <div key={label} className="flex items-baseline gap-1">
              <b
                className="font-mono text-lg font-bold leading-tight text-primary"
                style={{ textShadow: "0 0 8px #3ddc97" }}
              >
                {loading ? "—" : value}
              </b>
              <span className="font-mono text-[9px] text-gray-400">{label}</span>
            </div>
          ))}
        </Link>

        {/* Header */}
        <div className="flex items-center justify-between">
          <span className={HOME_TITLE}>
            {MONTHS_IT[month]} {year}
          </span>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="font-mono text-[10px] font-bold tracking-[.08em] uppercase text-primary"
          >
            Mese {expanded ? "▴" : "▾"}
          </button>
        </div>

        {/* Striscia settimana / mese intero: un solo blocco, così il pannello chiuso non aggiunge gap */}
        <div>
          {/* Striscia settimana (si chiude quando il mese è aperto) */}
          <div
            className="grid transition-[grid-template-rows] duration-200 ease-in-out"
            style={{ gridTemplateRows: expanded ? "0fr" : "1fr" }}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="grid grid-cols-7 gap-1">
                {week.map((d, i) => {
                  const key = localDateKey(d);
                  const isToday = key === todayKey;
                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setSelectedDate(d)}
                      tabIndex={expanded ? -1 : 0}
                      className={[
                        "flex flex-col items-center rounded-[9px] border pt-1 pb-1.5",
                        isToday
                          ? "bg-[#173a2c] border-primary text-primary"
                          : "border-gray-200 dark:border-zinc-700",
                      ].join(" ")}
                    >
                      <span className={`font-mono text-[9px] ${isToday ? "text-primary" : "text-gray-400"}`}>
                        {DAY_INITIALS[i]}
                      </span>
                      <span className={`${HOME_SERIF} text-[13px] font-bold leading-tight`}>{d.getDate()}</span>
                      <DayIndicators items={indicatorsByDate.get(key) ?? []} limit={3} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mese intero (calendario attuale) */}
          <div
            className="grid transition-[grid-template-rows] duration-200 ease-in-out"
            style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="grid grid-cols-7 gap-y-0.5">
                {DAY_INITIALS.map((d, i) => (
                  <span key={i} className="text-[10px] text-gray-400 text-center">
                    {d}
                  </span>
                ))}

                {cells.map((day, i) => {
                  if (!day) return <div key={i} />;
                  const key = localDateKey(day);
                  return (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setSelectedDate(day)}
                      tabIndex={expanded ? 0 : -1}
                      className="flex flex-col items-center gap-[1px]"
                    >
                      <span
                        className={[
                          "text-[10px] text-center w-5 h-5 flex items-center justify-center",
                          key === todayKey
                            ? "rounded-full bg-primary text-black font-semibold"
                            : "",
                        ].join(" ")}
                      >
                        {day.getDate()}
                      </span>
                      <DayIndicators items={indicatorsByDate.get(key) ?? []} limit={3} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modale giorno (condivisa con Panoramica) — fuori dalla card: lo swipe nella modale non tocca il calendario */}
      <DayTransactionsModal
        open={selectedDate !== null}
        onClose={() => setSelectedDate(null)}
        date={selectedDate ?? today}
        transactions={txByDate.get(selectedKey) ?? []}
        ricorrenze={ricorrenzeMap.get(selectedKey) ?? []}
      />
    </>
  );
}

// ----------------------------------------------------------------------
// Descrizione: calendario compatto della Home con indicatori categoria per
// settimana e mese; tap sul giorno apre la modale condivisa.
// ----------------------------------------------------------------------
