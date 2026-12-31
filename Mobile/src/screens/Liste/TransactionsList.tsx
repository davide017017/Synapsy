import React, { useMemo, useRef } from 'react';
import { FlatList, Pressable, Text } from 'react-native';
import { BottomSheetModal, BottomSheetBackdrop, BottomSheetView } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';

import { useTransactions } from '@/context/TransactionsContext';
import { useTransactionForm } from '@/context/TransactionFormContext';
import EmptyState from '@/components/shared/EmptyState';
import Screen from '@/components/shared/Screen';
import type { Transaction } from '@/features/transactions/types';
import RowItem from './components/RowItem';
import { styles, COLORS } from './styles';

export default function TransactionsList() {
    const { items, loading, error, refresh } = useTransactions();
    const { openEdit, confirmDelete } = useTransactionForm();
    const sheetRef = useRef<BottomSheetModal>(null);
    const snapPoints = useMemo(() => ['25%'], []);
    const current = useRef<Transaction | null>(null);

    const openActions = (tx: Transaction) => {
        current.current = tx;
        sheetRef.current?.present();
    };
    const closeActions = () => sheetRef.current?.dismiss();

    const handleEdit = () => {
        if (!current.current) return;
        closeActions();
        openEdit(current.current);
    };

    const handleDelete = () => {
        if (!current.current) return;
        closeActions();
        confirmDelete(current.current);
    };

    return (
        <Screen safeTop={false}>
            <FlatList
                data={items}
                keyExtractor={(i) => `${i.type}-${i.id}`}
                renderItem={({ item }) => <RowItem item={item} onActions={() => openActions(item)} />}
                contentContainerStyle={styles.listWrap}
                refreshing={loading}
                onRefresh={refresh}
                ListEmptyComponent={
                    <EmptyState message="Nessuna transazione" loading={loading} error={error} onRetry={refresh} />
                }
            />
            <BottomSheetModal
                ref={sheetRef}
                index={0}
                snapPoints={snapPoints}
                backdropComponent={(p) => (
                    <BottomSheetBackdrop {...p} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.45} />
                )}
                backgroundStyle={{
                    backgroundColor: COLORS.card,
                    borderTopLeftRadius: 16,
                    borderTopRightRadius: 16,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                }}
                handleIndicatorStyle={{ backgroundColor: COLORS.muted }}
            >
                <BottomSheetView style={{ padding: 16, gap: 10 }}>
                    <Pressable
                        onPress={handleEdit}
                        style={({ pressed }) => [
                            styles.actionRow,
                            { backgroundColor: COLORS.greenSoft, borderColor: COLORS.greenBorder },
                            pressed && { opacity: 0.96 },
                        ]}
                    >
                        <Ionicons name="pencil" size={16} color={COLORS.primary} />
                        <Text style={{ color: COLORS.primary, fontWeight: '700' }}>Modifica</Text>
                    </Pressable>
                    <Pressable
                        onPress={handleDelete}
                        style={({ pressed }) => [
                            styles.actionRow,
                            { backgroundColor: COLORS.redSoft, borderColor: COLORS.redBorder },
                            pressed && { opacity: 0.96 },
                        ]}
                    >
                        <Ionicons name="trash" size={16} color={COLORS.red} />
                        <Text style={{ color: COLORS.red, fontWeight: '700' }}>Elimina</Text>
                    </Pressable>
                </BottomSheetView>
            </BottomSheetModal>
        </Screen>
    );
}
