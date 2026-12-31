// Dashboard: UNA FlatList (header + card + lista)
// - BottomSheet (@gorhom/bottom-sheet) per dettaglio transazione
// - Azioni nel dettaglio: Modifica / Elimina

import React, { useMemo, useCallback, useRef, useState } from "react";
import { View, Text, StyleSheet, FlatList, Image, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomSheetModal, BottomSheetView, BottomSheetBackdrop } from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAuth } from "@/context/AuthContext";
import { useTransactions } from "@/context/TransactionsContext";
import { useTransactionForm } from "@/context/TransactionFormContext";
import { useCategories } from "@/context/CategoriesContext";
import { useUser } from "@/context/UserContext";
import { getTransaction } from "@/features/transactions/api";
import type { Transaction } from "@/features/transactions/types";
import Button from "@/components/shared/Button";
import Card from "@/components/shared/Card";
import EmptyState from "@/components/shared/EmptyState";
import Screen from "@/components/shared/Screen";
import { COLORS, TYPE } from "@/theme/tokens";
import { formatDate, formatEur, formatSigned } from "@/utils/format";
import RowItem from "./Liste/components/RowItem";

const HIDDEN = "******";

function Stat({ label, value, color = COLORS.text }: { label: string; value: string | number; color?: string }) {
    return (
        <View style={styles.stat}>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={[styles.statValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
                {value}
            </Text>
        </View>
    );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
    return (
        <View style={styles.infoRow}>
            <Text style={[TYPE.label, { width: 110 }]}>{label}</Text>
            <Text style={[{ flex: 1, color: COLORS.text, fontSize: 14 }, mono && TYPE.mono]} numberOfLines={3}>
                {value}
            </Text>
        </View>
    );
}

export default function HomeScreen() {
    const { user } = useAuth();
    const { loading: loadingUser, refresh: refreshUser } = useUser();
    const { items: txs, refresh: refreshTxs, loading: loadingTxs, error } = useTransactions();
    const { items: cats, refresh: refreshCats, loading: loadingCats } = useCategories();
    const { openCreate, openEdit, confirmDelete } = useTransactionForm();
    const insets = useSafeAreaInsets();

    const [showMoney, setShowMoney] = useState(true);
    const [detail, setDetail] = useState<Transaction | null>(null);

    const onRefresh = useCallback(() => {
        refreshUser();
        refreshCats();
        refreshTxs();
    }, [refreshUser, refreshCats, refreshTxs]);

    const totals = useMemo(() => {
        const t = { entrate: 0, spese: 0, inCount: 0, outCount: 0 };
        for (const tx of txs) {
            if (tx.type === "entrata") {
                t.entrate += tx.amount;
                t.inCount++;
            } else {
                t.spese += tx.amount;
                t.outCount++;
            }
        }
        return t;
    }, [txs]);

    // L'elenco arriva già ordinato dal più recente
    const latestList = useMemo(() => txs.slice(0, 10), [txs]);

    // Senza dati (caricamento o errore) si mostra un trattino, non zero
    const noData = txs.length === 0 && (loadingTxs || Boolean(error));
    const money = (text: string) => (noData ? "—" : showMoney ? text : HIDDEN);
    const count = (n: number) => (noData ? "—" : n);

    const sheetRef = useRef<BottomSheetModal>(null);
    const openDetail = (tx: Transaction) => {
        setDetail(tx);
        sheetRef.current?.present();
        // Le note non sono nell'elenco: si leggono dal dettaglio
        const setNotes = (notes: string | null) =>
            setDetail((d) => (d?.id === tx.id && d.type === tx.type ? { ...d, notes } : d));
        getTransaction(tx.id, tx.type).then(
            (full) => setNotes(full.notes ?? null),
            () => setNotes("Non disponibili"),
        );
    };
    const closeDetail = () => sheetRef.current?.dismiss();

    const ListHeader = (
        <View style={{ gap: 8 }}>
            <View style={styles.header}>
                <Image
                    // eslint-disable-next-line @typescript-eslint/no-require-imports
                    source={require("../../assets/images/icon_1024x1024.webp")}
                    style={styles.logo}
                    accessibilityLabel="Logo Synapsy"
                />
                <Text style={styles.hello} numberOfLines={1}>
                    Benvenuto, {user?.name || "utente"}!
                </Text>
                <Text style={styles.subtitle}>Monitora spese ed entrate e tieni d’occhio il saldo.</Text>
            </View>

            <Button title="Nuova Transazione" icon="add-circle-outline" onPress={openCreate} />

            <Card title="Saldo attuale">
                <Text
                    style={[styles.balance, { color: totals.entrate >= totals.spese ? COLORS.green : COLORS.red }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                >
                    {money(formatEur(totals.entrate - totals.spese))}
                </Text>
                <Pressable
                    onPress={() => setShowMoney((v) => !v)}
                    style={styles.eyeBtn}
                    hitSlop={10}
                    accessibilityRole="button"
                    accessibilityLabel={showMoney ? "Nascondi importi" : "Mostra importi"}
                >
                    <Ionicons name={showMoney ? "eye-outline" : "eye-off-outline"} size={18} color={COLORS.primary} />
                </Pressable>
                <View style={styles.statRow}>
                    <Stat label="Entrate" value={money(formatEur(totals.entrate))} color={COLORS.green} />
                    <Stat label="Spese" value={money(formatEur(totals.spese))} color={COLORS.red} />
                </View>
            </Card>

            <View style={{ flexDirection: "row", gap: 8 }}>
                <Card title="Riepilogo (n°)" style={styles.half}>
                    <View style={styles.statRow}>
                        <Stat label="Transazioni" value={count(txs.length)} />
                        <Stat label="Categorie" value={cats.length || "—"} />
                    </View>
                    <View style={styles.statRow}>
                        <Stat label="Entrate" value={count(totals.inCount)} color={COLORS.green} />
                        <Stat label="Spese" value={count(totals.outCount)} color={COLORS.red} />
                    </View>
                </Card>
                <Card title="Storico" style={styles.half}>
                    <View style={styles.statRow}>
                        <Stat label="Ultima transazione" value={formatDate(txs[0]?.date)} />
                    </View>
                    <View style={styles.statRow}>
                        <Stat label="Prima transazione" value={formatDate(txs[txs.length - 1]?.date)} />
                    </View>
                </Card>
            </View>

            <Text style={styles.section}>Ultime transazioni</Text>
        </View>
    );

    return (
        <Screen>
            <FlatList
                data={latestList}
                keyExtractor={(t) => `${t.type}-${t.id}`}
                ListHeaderComponent={ListHeader}
                ListEmptyComponent={
                    <EmptyState message="Nessuna transazione" loading={loadingTxs} error={error} onRetry={refreshTxs} />
                }
                renderItem={({ item }) => <RowItem item={item} onPress={() => openDetail(item)} style={styles.row} />}
                refreshing={loadingUser || loadingTxs || loadingCats}
                onRefresh={onRefresh}
                contentContainerStyle={{ padding: 12, paddingBottom: 28 }}
            />

            <BottomSheetModal
                ref={sheetRef}
                backdropComponent={(p) => (
                    <BottomSheetBackdrop {...p} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.6} />
                )}
                backgroundStyle={styles.sheet}
                handleIndicatorStyle={{ backgroundColor: COLORS.muted }}
            >
                <BottomSheetView style={{ padding: 16, paddingBottom: insets.bottom + 16, gap: 12 }}>
                    {detail ? (
                        <>
                            <Text style={[TYPE.label, { color: COLORS.primary }]}>Dettaglio transazione</Text>
                            <InfoRow label="Descrizione" value={detail.description || "—"} />
                            <InfoRow label="Importo" value={formatSigned(detail.type, detail.amount)} mono />
                            <InfoRow label="Data" value={formatDate(detail.date)} mono />
                            <InfoRow label="Categoria" value={detail.category?.name ?? "Senza categoria"} />
                            <InfoRow label="Tipo" value={detail.type === "spesa" ? "Spesa" : "Entrata"} />
                            <InfoRow label="Note" value={detail.notes === undefined ? "…" : detail.notes || "—"} />
                            <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
                                <Button
                                    title="Modifica"
                                    icon="pencil"
                                    variant="success"
                                    style={{ flex: 1 }}
                                    onPress={() => {
                                        closeDetail();
                                        openEdit(detail);
                                    }}
                                />
                                <Button
                                    title="Elimina"
                                    icon="trash"
                                    variant="danger"
                                    style={{ flex: 1 }}
                                    onPress={() => {
                                        closeDetail();
                                        confirmDelete(detail);
                                    }}
                                />
                            </View>
                        </>
                    ) : null}
                </BottomSheetView>
            </BottomSheetModal>
        </Screen>
    );
}

const styles = StyleSheet.create({
    header: { alignItems: "center", marginVertical: 8 },
    logo: { width: 56, height: 56, borderRadius: 12, marginBottom: 6 },
    hello: { fontSize: 18, fontWeight: "800", color: COLORS.text, textAlign: "center" },
    subtitle: { marginTop: 2, color: COLORS.muted, fontSize: 12, textAlign: "center" },

    balance: { ...TYPE.mono, fontSize: 28, fontWeight: "700" },
    eyeBtn: { position: "absolute", top: 10, right: 12, padding: 4 },
    half: { flex: 1, minWidth: 0 },
    statRow: { flexDirection: "row", gap: 8, marginTop: 8 },
    stat: { flex: 1, minWidth: 0, gap: 2 },
    statLabel: { color: COLORS.muted, fontSize: 11 },
    statValue: { ...TYPE.mono, fontSize: 15, fontWeight: "700" },

    section: { ...TYPE.label, marginTop: 8, marginBottom: 8 },
    row: {
        paddingHorizontal: 12,
        marginBottom: 8,
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderBottomWidth: 1,
        borderRadius: 12,
    },

    infoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    sheet: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
});
