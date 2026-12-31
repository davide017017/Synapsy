// Form unico per creare e modificare una transazione: campi, ordine e testi della modale della PWA
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheetScrollView, type BottomSheetScrollViewMethods } from '@gorhom/bottom-sheet';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import Button from '@/components/shared/Button';
import { useCategories } from '@/context/CategoriesContext';
import { createTransaction, getTransaction, updateTransaction } from '@/features/transactions/api';
import type { Transaction, TxType } from '@/features/transactions/types';
import { validateTransaction, type FormErrors } from '@/features/transactions/validation';
import { toApiError } from '@/lib/errors';
import { COLORS, TYPE } from '@/theme/tokens';
import { renderCategoryIcon } from '@/utils/categoryIcons';
import { readableColor, withAlpha } from '@/utils/color';
import { dayKey, formatDate, fromDayKey, parseAmount } from '@/utils/format';

type Props = {
    transaction?: Transaction; // assente = nuova transazione
    onSavingChange: (saving: boolean) => void;
    onSaved: () => void;
    onCancel: () => void;
};

const QUICK_DAYS = [
    { label: 'Altro ieri', offset: 2 },
    { label: 'Ieri', offset: 1 },
    { label: 'Oggi', offset: 0 },
];

const daysAgo = (offset: number) => {
    const d = new Date();
    return dayKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset));
};

const ACCENT = {
    entrata: { color: COLORS.green, soft: COLORS.greenSoft, border: COLORS.greenBorder },
    spesa: { color: COLORS.red, soft: COLORS.redSoft, border: COLORS.redBorder },
};

// Altezza della tastiera: serve a tenere campi e pulsanti sempre visibili
function useKeyboardHeight() {
    const [height, setHeight] = useState(0);
    useEffect(() => {
        const ios = Platform.OS === 'ios';
        const show = Keyboard.addListener(ios ? 'keyboardWillShow' : 'keyboardDidShow', (e) =>
            setHeight(e.endCoordinates.height),
        );
        const hide = Keyboard.addListener(ios ? 'keyboardWillHide' : 'keyboardDidHide', () => setHeight(0));
        return () => {
            show.remove();
            hide.remove();
        };
    }, []);
    return height;
}

function FieldError({ message }: { message?: string }) {
    if (!message) return null;
    return (
        <Text style={styles.error} accessibilityRole="alert">
            {message}
        </Text>
    );
}

export default function TransactionForm({ transaction, onSavingChange, onSaved, onCancel }: Props) {
    const insets = useSafeAreaInsets();
    const keyboard = useKeyboardHeight();
    const { items: categories, loading: loadingCategories, error: categoriesError, refresh } = useCategories();

    const [type, setType] = useState<TxType>(transaction?.type ?? 'spesa');
    const [categoryId, setCategoryId] = useState<number | undefined>(transaction?.category?.id);
    const [description, setDescription] = useState(transaction?.description ?? '');
    const [amount, setAmount] = useState(transaction ? transaction.amount.toFixed(2).replace('.', ',') : '');
    const [date, setDate] = useState(transaction?.date.slice(0, 10) ?? daysAgo(0));
    const [notes, setNotes] = useState('');

    const [showCategories, setShowCategories] = useState(false);
    const [showCalendar, setShowCalendar] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});
    const [formError, setFormError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const savingRef = useRef(false); // blocca il doppio tocco prima del re-render

    // In modifica le note arrivano dal dettaglio: senza, il PUT le cancellerebbe
    const [notesState, setNotesState] = useState<'ready' | 'loading' | 'error'>(transaction ? 'loading' : 'ready');
    useEffect(() => {
        if (!transaction || notesState !== 'loading') return;
        let active = true;
        getTransaction(transaction.id, transaction.type).then(
            (full) => {
                if (!active) return;
                setNotes(full.notes ?? '');
                setNotesState('ready');
            },
            () => active && setNotesState('error'),
        );
        return () => {
            active = false;
        };
    }, [transaction, notesState]);

    // Porta il campo attivo in vista quando compare la tastiera o cambia campo
    const scrollRef = useRef<BottomSheetScrollViewMethods>(null);
    const offsets = useRef<Record<string, number>>({});
    const focused = useRef<string | null>(null);
    const measure = (name: string) => (e: { nativeEvent: { layout: { y: number } } }) => {
        offsets.current[name] = e.nativeEvent.layout.y;
    };
    const reveal = (name: string | null) => {
        if (name) scrollRef.current?.scrollTo({ y: Math.max(0, (offsets.current[name] ?? 0) - 12), animated: true });
    };
    useEffect(() => {
        if (keyboard) requestAnimationFrame(() => reveal(focused.current));
    }, [keyboard]);
    const focusProps = (name: string) => ({
        onFocus: () => {
            focused.current = name;
            if (keyboard) reveal(name);
        },
        onBlur: () => {
            if (focused.current === name) focused.current = null;
        },
    });

    const accent = ACCENT[type];
    const available = useMemo(() => categories.filter((c) => c.type === type), [categories, type]);
    const category = available.find((c) => c.id === categoryId);
    const categoryColor = readableColor(category?.color, accent.color);

    const clearError = (name: string) =>
        setErrors(({ [name]: _removed, ...rest }) => rest);

    const changeType = (next: TxType) => {
        if (next === type) return;
        setType(next);
        setCategoryId(undefined);
        clearError('category_id');
    };

    const submit = async () => {
        if (savingRef.current) return;
        Keyboard.dismiss();
        setFormError(null);
        const found = validateTransaction({ description, amount, category_id: category?.id });
        setErrors(found);
        const first = ['category_id', 'description', 'amount'].find((k) => found[k]);
        if (first) return reveal(first);

        savingRef.current = true;
        setSaving(true);
        onSavingChange(true);
        const payload = {
            description: description.trim(),
            amount: Math.round(parseAmount(amount) * 100) / 100,
            date,
            category_id: category!.id,
            notes: notes.trim() || null,
        };
        try {
            if (transaction) await updateTransaction(transaction, type, payload);
            else await createTransaction(type, payload);
            onSavingChange(false);
            onSaved();
        } catch (e) {
            // I dati restano nel form, pronti per un nuovo tentativo
            const { message, fields } = toApiError(e, 'Salvataggio non riuscito. Riprova.');
            setErrors(fields);
            setFormError(message);
            onSavingChange(false);
            setSaving(false);
            savingRef.current = false;
        }
    };

    const inputBorder = (name: string) => ({ borderColor: errors[name] ? COLORS.red : accent.border });
    const submitLabel = saving ? 'Salvataggio…' : `${transaction ? 'Salva' : 'Crea'} ${type}`;

    return (
        <View style={{ flex: 1 }}>
            <View style={styles.header}>
                <Text style={[TYPE.label, { color: COLORS.primary }]}>
                    {transaction ? 'Modifica transazione' : 'Nuova transazione'}
                </Text>
                <Pressable
                    onPress={onCancel}
                    disabled={saving}
                    hitSlop={12}
                    accessibilityRole="button"
                    accessibilityLabel="Chiudi"
                >
                    <Ionicons name="close" size={22} color={COLORS.muted} />
                </Pressable>
            </View>

            <BottomSheetScrollView
                ref={scrollRef}
                style={{ flex: 1 }}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
            >
                <View style={styles.rowGap} pointerEvents={saving ? 'none' : 'auto'}>
                    {(['entrata', 'spesa'] as const).map((t) => {
                        const on = t === type;
                        return (
                            <Pressable
                                key={t}
                                onPress={() => changeType(t)}
                                style={[
                                    styles.typeBtn,
                                    on && { backgroundColor: ACCENT[t].soft, borderColor: ACCENT[t].border },
                                ]}
                                accessibilityRole="button"
                                accessibilityState={{ selected: on }}
                            >
                                <Text style={[TYPE.label, { fontSize: 13, color: on ? ACCENT[t].color : COLORS.muted }]}>
                                    {t}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>

                <View onLayout={measure('category_id')} pointerEvents={saving ? 'none' : 'auto'}>
                    <Text style={styles.label}>Categoria</Text>
                    <Pressable
                        onPress={() => {
                            Keyboard.dismiss();
                            setShowCategories((v) => !v);
                        }}
                        style={[styles.input, styles.select, inputBorder('category_id')]}
                        accessibilityRole="button"
                        accessibilityState={{ expanded: showCategories }}
                    >
                        {category
                            ? renderCategoryIcon(category.icon, {
                                  size: 18,
                                  color: categoryColor,
                                  nameHint: category.name,
                              })
                            : null}
                        <Text style={[styles.selectText, !category && { color: COLORS.muted }]} numberOfLines={1}>
                            {category?.name ?? 'Seleziona categoria'}
                        </Text>
                        <Ionicons
                            name={showCategories ? 'chevron-up' : 'chevron-down'}
                            size={16}
                            color={COLORS.muted}
                        />
                    </Pressable>
                    <FieldError message={errors.category_id} />
                    {showCategories ? (
                        <View style={styles.categoryGrid}>
                            {available.map((c) => {
                                const color = readableColor(c.color, accent.color);
                                const on = c.id === categoryId;
                                return (
                                    <Pressable
                                        key={c.id}
                                        onPress={() => {
                                            setCategoryId(c.id);
                                            setShowCategories(false);
                                            clearError('category_id');
                                        }}
                                        style={[
                                            styles.categoryBtn,
                                            {
                                                backgroundColor: withAlpha(color, on ? 0.25 : 0.1),
                                                borderColor: withAlpha(color, on ? 0.9 : 0.35),
                                            },
                                        ]}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: on }}
                                    >
                                        {renderCategoryIcon(c.icon, { size: 22, color, nameHint: c.name })}
                                        <Text style={styles.categoryName} numberOfLines={2}>
                                            {c.name}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                            {available.length === 0 ? (
                                <View style={{ gap: 8 }}>
                                    <Text style={{ color: COLORS.muted }}>
                                        {loadingCategories
                                            ? 'Caricamento…'
                                            : categoriesError
                                              ? 'Impossibile caricare le categorie.'
                                              : 'Nessuna categoria per questo tipo.'}
                                    </Text>
                                    {categoriesError && !loadingCategories ? (
                                        <Button title="Riprova" variant="outline" onPress={refresh} />
                                    ) : null}
                                </View>
                            ) : null}
                        </View>
                    ) : null}
                </View>

                <View onLayout={measure('description')}>
                    <Text style={styles.label}>Descrizione</Text>
                    <TextInput
                        value={description}
                        onChangeText={(v) => {
                            setDescription(v);
                            clearError('description');
                        }}
                        {...focusProps('description')}
                        editable={!saving}
                        maxLength={255}
                        placeholder="Descrizione"
                        placeholderTextColor={COLORS.muted}
                        keyboardAppearance="dark"
                        returnKeyType="done"
                        accessibilityLabel="Descrizione"
                        style={[styles.input, inputBorder('description')]}
                    />
                    <FieldError message={errors.description} />
                </View>

                <View onLayout={measure('amount')}>
                    <Text style={styles.label}>Importo</Text>
                    <TextInput
                        value={amount}
                        onChangeText={(v) => {
                            if (!/^[0-9.,]*$/.test(v)) return;
                            setAmount(v);
                            clearError('amount');
                        }}
                        {...focusProps('amount')}
                        editable={!saving}
                        keyboardType="decimal-pad"
                        keyboardAppearance="dark"
                        placeholder="0,00 €"
                        placeholderTextColor={COLORS.muted}
                        accessibilityLabel="Importo"
                        style={[styles.input, styles.amount, { color: accent.color }, inputBorder('amount')]}
                    />
                    <FieldError message={errors.amount} />
                </View>

                <View onLayout={measure('date')} pointerEvents={saving ? 'none' : 'auto'}>
                    <Text style={styles.label}>Data</Text>
                    <Pressable
                        onPress={() => {
                            Keyboard.dismiss();
                            setShowCalendar((v) => !v);
                        }}
                        style={[styles.input, styles.select, inputBorder('date')]}
                        accessibilityRole="button"
                        accessibilityLabel={`Apri calendario, ${formatDate(date)}`}
                    >
                        <Ionicons name="calendar-outline" size={18} color={COLORS.muted} />
                        <Text style={[styles.selectText, TYPE.mono]}>{formatDate(date)}</Text>
                    </Pressable>
                    {showCalendar ? (
                        <DateTimePicker
                            mode="date"
                            display={Platform.OS === 'ios' ? 'inline' : 'default'}
                            themeVariant="dark"
                            accentColor={COLORS.primary}
                            locale="it-IT"
                            value={fromDayKey(date)}
                            onChange={(event, picked) => {
                                setShowCalendar(false);
                                if (event.type === 'set' && picked) setDate(dayKey(picked));
                            }}
                        />
                    ) : null}
                    <View style={[styles.rowGap, { marginTop: 8 }]}>
                        {QUICK_DAYS.map(({ label, offset }) => {
                            const key = daysAgo(offset);
                            const on = key === date;
                            const color = on ? accent.color : COLORS.muted;
                            return (
                                <Pressable
                                    key={label}
                                    onPress={() => {
                                        setDate(key);
                                        setShowCalendar(false);
                                    }}
                                    style={[
                                        styles.dayBtn,
                                        on && { backgroundColor: accent.soft, borderColor: accent.border },
                                    ]}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: on }}
                                >
                                    <Text style={{ color, fontSize: 13, fontWeight: '600' }}>{label}</Text>
                                    <Text style={[TYPE.mono, { color, fontSize: 11 }]}>{formatDate(key).slice(0, 5)}</Text>
                                </Pressable>
                            );
                        })}
                    </View>
                    <FieldError message={errors.date} />
                </View>

                <View onLayout={measure('notes')}>
                    <Text style={styles.label}>Note (opzionale)</Text>
                    {notesState === 'ready' ? (
                        <TextInput
                            value={notes}
                            onChangeText={setNotes}
                            {...focusProps('notes')}
                            editable={!saving}
                            multiline
                            placeholder="Note (opzionale)"
                            placeholderTextColor={COLORS.muted}
                            keyboardAppearance="dark"
                            accessibilityLabel="Note"
                            style={[styles.input, styles.notes, inputBorder('notes')]}
                        />
                    ) : notesState === 'loading' ? (
                        <ActivityIndicator color={COLORS.primary} style={{ padding: 16 }} />
                    ) : (
                        <View style={{ gap: 8 }}>
                            <FieldError message="Impossibile caricare le note: servono per salvare senza perderle." />
                            <Button title="Riprova" variant="outline" onPress={() => setNotesState('loading')} />
                        </View>
                    )}
                    <FieldError message={errors.notes} />
                </View>
            </BottomSheetScrollView>

            <View style={[styles.footer, { paddingBottom: (keyboard || insets.bottom) + 10 }]}>
                {formError ? <FieldError message={formError} /> : null}
                <View style={styles.rowGap}>
                    <Button title="Annulla" variant="outline" onPress={onCancel} disabled={saving} style={{ flex: 1 }} />
                    <Button
                        title={submitLabel}
                        variant={type === 'entrata' ? 'success' : 'danger'}
                        onPress={submit}
                        disabled={saving || notesState !== 'ready'}
                        style={{ flex: 2 }}
                    />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderColor: COLORS.border,
    },
    content: { padding: 16, gap: 14 },
    rowGap: { flexDirection: 'row', gap: 8 },
    typeBtn: {
        flex: 1,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    label: { ...TYPE.label, marginBottom: 6 },
    input: {
        minHeight: 46,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        backgroundColor: COLORS.card,
        color: COLORS.text,
        fontSize: 16,
    },
    select: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    selectText: { flex: 1, color: COLORS.text, fontSize: 16 },
    amount: { ...TYPE.mono, minHeight: 64, fontSize: 30, fontWeight: '700', textAlign: 'center' },
    notes: { minHeight: 80, textAlignVertical: 'top' },
    categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
    categoryBtn: {
        width: '31%',
        minHeight: 72,
        padding: 8,
        gap: 6,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
        borderWidth: 1,
    },
    categoryName: { color: COLORS.text, fontSize: 12, textAlign: 'center' },
    dayBtn: {
        flex: 1,
        paddingVertical: 8,
        gap: 2,
        alignItems: 'center',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.card,
    },
    error: { color: COLORS.red, fontSize: 13, marginTop: 6 },
    footer: {
        paddingHorizontal: 16,
        paddingTop: 10,
        gap: 10,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bg,
    },
});
