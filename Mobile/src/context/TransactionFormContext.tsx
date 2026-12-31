// Modale unica per creare/modificare, eliminazione e messaggi di conferma.
// Dopo ogni operazione aggiorna il contesto usato da Home, lista e Panoramica.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, StyleSheet, Text } from 'react-native';
import { BottomSheetBackdrop, BottomSheetModal } from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GridBackground } from '@/components/shared/Screen';
import TransactionForm from '@/components/transactions/TransactionForm';
import { deleteTransaction } from '@/features/transactions/api';
import type { Transaction } from '@/features/transactions/types';
import { toApiError } from '@/lib/errors';
import { COLORS } from '@/theme/tokens';
import { useTransactions } from './TransactionsContext';

type Ctx = {
    openCreate: () => void;
    openEdit: (tx: Transaction) => void;
    confirmDelete: (tx: Transaction) => void;
};

const TransactionFormContext = createContext<Ctx>({} as Ctx);

const SNAP_POINTS = ['92%'];

function Toast({ message, onHide }: { message: string; onHide: () => void }) {
    const insets = useSafeAreaInsets();
    const opacity = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        AccessibilityInfo.announceForAccessibility(message);
        const fade = (toValue: number) => Animated.timing(opacity, { toValue, duration: 180, useNativeDriver: true });
        const animation = Animated.sequence([fade(1), Animated.delay(2400), fade(0)]);
        animation.start(({ finished }) => finished && onHide());
        return () => animation.stop();
    }, [message, onHide, opacity]);
    return (
        <Animated.View style={[styles.toast, { top: insets.top + 8, opacity }]} pointerEvents="none">
            <Text style={styles.toastText}>{message}</Text>
        </Animated.View>
    );
}

export const TransactionFormProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
    const { refresh } = useTransactions();
    const sheetRef = useRef<BottomSheetModal>(null);
    const [request, setRequest] = useState<{ key: number; tx?: Transaction }>({ key: 0 });
    const [saving, setSaving] = useState(false);
    const [toast, setToast] = useState<{ key: number; message: string } | null>(null);

    const notify = useCallback(
        (message: string) => setToast((prev) => ({ key: (prev?.key ?? 0) + 1, message })),
        [],
    );
    const hideToast = useCallback(() => setToast(null), []);

    const afterChange = useCallback(
        async (message: string) => {
            notify(message);
            if (!(await refresh())) notify('Operazione riuscita, ma elenco non aggiornato: trascina per ricaricare.');
        },
        [notify, refresh],
    );

    const value = useMemo<Ctx>(() => {
        const open = (tx?: Transaction) => {
            setRequest((prev) => ({ key: prev.key + 1, tx }));
            sheetRef.current?.present();
        };
        return {
            openCreate: () => open(),
            openEdit: open,
            confirmDelete: (tx) =>
                Alert.alert('Confermi di voler eliminare la transazione?', tx.description, [
                    { text: 'Annulla', style: 'cancel' },
                    {
                        text: 'Elimina',
                        style: 'destructive',
                        onPress: async () => {
                            try {
                                await deleteTransaction(tx.id, tx.type);
                            } catch (e) {
                                Alert.alert('Errore', toApiError(e, 'Impossibile eliminare la transazione.').message);
                                return;
                            }
                            await afterChange('Transazione eliminata!');
                        },
                    },
                ]),
        };
    }, [afterChange]);

    const close = () => sheetRef.current?.dismiss();

    return (
        <TransactionFormContext.Provider value={value}>
            {children}
            <BottomSheetModal
                ref={sheetRef}
                snapPoints={SNAP_POINTS}
                enableDynamicSizing={false}
                enablePanDownToClose={!saving}
                stackBehavior="push"
                backdropComponent={(p) => (
                    <BottomSheetBackdrop
                        {...p}
                        appearsOnIndex={0}
                        disappearsOnIndex={-1}
                        opacity={0.6}
                        pressBehavior={saving ? 'none' : 'close'}
                    />
                )}
                backgroundStyle={styles.sheet}
                handleIndicatorStyle={{ backgroundColor: COLORS.muted }}
            >
                <GridBackground />
                <TransactionForm
                    key={request.key}
                    transaction={request.tx}
                    onSavingChange={setSaving}
                    onCancel={close}
                    onSaved={() => {
                        close();
                        afterChange(request.tx ? 'Transazione aggiornata!' : 'Transazione creata!');
                    }}
                />
            </BottomSheetModal>
            {toast ? <Toast key={toast.key} message={toast.message} onHide={hideToast} /> : null}
        </TransactionFormContext.Provider>
    );
};

export const useTransactionForm = () => useContext(TransactionFormContext);

const styles = StyleSheet.create({
    sheet: { backgroundColor: COLORS.bg, borderWidth: 1, borderColor: COLORS.border },
    toast: {
        position: 'absolute',
        left: 16,
        right: 16,
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.primary,
        backgroundColor: COLORS.card,
    },
    toastText: { color: COLORS.text, textAlign: 'center', fontWeight: '600' },
});
