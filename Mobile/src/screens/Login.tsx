// Login "glass card": sfondo e overlay non intercettano i tocchi
// Toggle visibilità password con icona "occhio"
import React, { useRef, useState } from "react";
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    ActivityIndicator,
    Keyboard,
    Image,
    Modal,
    Pressable,
    Platform,
    Switch,
    type TextInputInstance,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/shared/Button";
import { COLORS } from "../theme/tokens";
import { shadowLg, shadowSm } from "../ui/shadow";
import { useAuth } from "../context/AuthContext";

type FormData = { email: string; password: string };
type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

export default function Login() {
    const { login } = useAuth();
    const insets = useSafeAreaInsets();
    const pwdRef = useRef<TextInputInstance>(null);

    const [serverError, setServerError] = useState<string | null>(null);
    const [showReg, setShowReg] = useState(false);
    const [showForgot, setShowForgot] = useState(false);
    const [remember, setRemember] = useState(true);

    const [showPwd, setShowPwd] = useState(false);
    const eyeIcon: IoniconName = showPwd ? "eye-off-outline" : "eye-outline";

    const {
        control,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<FormData>({
        defaultValues: { email: "", password: "" },
        mode: "onChange",
    });

    const onSubmit = handleSubmit(async (data) => {
        setServerError(null);
        Keyboard.dismiss();
        try {
            await login(data.email.trim(), data.password);
            // TODO: persist email se remember === true (AsyncStorage)
        } catch (e: any) {
            setServerError(e?.message ?? "Credenziali non valide");
        }
    });

    async function handleDemoLogin() {
        await login("demo@synapsy.app", "demo");
    }

    return (
        // Nota: box-none per non far “mangiare” tocchi a wrapper non interattivi
        <View style={styles.root} pointerEvents="box-none">
            {/* SFONDO (non intercetta tocchi) */}
            <View style={styles.bgWrap} pointerEvents="none">
                <Image source={require("../../assets/images/bg-login.webp")} style={styles.bgImg} resizeMode="cover" />
            </View>

            {/* OVERLAY SCURO (non intercetta tocchi) */}
            <View style={styles.overlay} pointerEvents="none" />

            <View style={styles.card}>
                <Text style={styles.title}>Accedi a Synapsy</Text>

                <View style={styles.inputWrap}>
                    <Ionicons name="mail-outline" size={18} color={COLORS.muted} style={styles.inputIcon} />
                    <Controller
                        control={control}
                        name="email"
                        rules={{
                            required: "Email richiesta",
                            pattern: { value: /\S+@\S+\.\S+/, message: "Email non valida" },
                        }}
                        render={({ field: { value, onChange, onBlur } }) => (
                            <TextInput
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                autoCapitalize="none"
                                autoComplete="email"
                                keyboardType="email-address"
                                placeholder="user@domain.com"
                                placeholderTextColor={COLORS.muted}
                                returnKeyType="next"
                                onSubmitEditing={() => pwdRef.current?.focus()}
                                style={[styles.input, { paddingLeft: 42 }, errors.email && styles.inputError]}
                            />
                        )}
                    />
                </View>
                {errors.email ? <Text style={styles.error}>{errors.email.message}</Text> : null}

                <View style={styles.inputWrap}>
                    <Ionicons name="lock-closed-outline" size={18} color={COLORS.muted} style={styles.inputIcon} />

                    <Controller
                        control={control}
                        name="password"
                        rules={{
                            required: "Password richiesta",
                            minLength: { value: 6, message: "Minimo 6 caratteri" },
                        }}
                        render={({ field: { value, onChange, onBlur } }) => (
                            <TextInput
                                ref={pwdRef}
                                value={value}
                                onChangeText={onChange}
                                onBlur={onBlur}
                                autoCapitalize="none"
                                autoComplete="password"
                                textContentType="password"
                                secureTextEntry={!showPwd}
                                placeholder="Password"
                                placeholderTextColor={COLORS.muted}
                                returnKeyType="done"
                                onSubmitEditing={() => onSubmit()}
                                style={[
                                    styles.input,
                                    { paddingLeft: 42, paddingRight: 42 }, // spazio per icona destra
                                    errors.password && styles.inputError,
                                ]}
                            />
                        )}
                    />

                    <Pressable
                        onPress={() => setShowPwd((v) => !v)}
                        hitSlop={12}
                        style={styles.inputIconRight}
                        accessibilityRole="button"
                        accessibilityLabel={showPwd ? "Nascondi password" : "Mostra password"}
                    >
                        <Ionicons name={eyeIcon} size={18} color={COLORS.muted} />
                    </Pressable>
                </View>
                {errors.password ? <Text style={styles.error}>{errors.password.message}</Text> : null}

                <View style={styles.rememberRow}>
                    <Switch
                        value={remember}
                        onValueChange={setRemember}
                        trackColor={{ false: COLORS.border, true: COLORS.primaryDark }}
                        thumbColor={remember ? COLORS.primary : COLORS.muted}
                    />
                    <Text style={styles.rememberText}>Ricorda la mia e-mail</Text>
                </View>

                {serverError ? <Text style={[styles.error, { marginTop: 6 }]}>{serverError}</Text> : null}

                <Button
                    title={isSubmitting ? "Accesso…" : "Accedi"}
                    icon="enter-outline"
                    onPress={() => {
                        if (!isSubmitting) onSubmit();
                    }}
                    disabled={isSubmitting}
                    style={{ marginTop: 10 }}
                />
                {isSubmitting ? <ActivityIndicator color="#fff" style={{ marginTop: 10 }} /> : null}

                <View style={styles.secondaryRow}>
                    <Pressable
                        onPress={() => setShowForgot(true)}
                        style={styles.secondaryLinkRow}
                        accessibilityRole="button"
                    >
                        <Ionicons name="lock-closed" size={14} color={COLORS.primary} />
                        <Text style={styles.secondaryLink}> Password dimenticata?</Text>
                    </Pressable>

                    <View style={{ height: 8 }} />

                    <Text style={styles.secondaryText}>
                        Non hai un account?{" "}
                        <Text style={styles.secondaryLink} onPress={() => setShowReg(true)}>
                            Registrati
                        </Text>
                    </Text>
                </View>
            </View>

            <Button
                title="Entra come Demo"
                icon="key-outline"
                onPress={handleDemoLogin}
                variant="outline"
                style={styles.demoWrapper}
            />

            <View style={[styles.legalBar, { bottom: insets.bottom + 12 }]} pointerEvents="box-none">
                <Pressable style={styles.pill}>
                    <Ionicons name="shield-checkmark-outline" size={14} color="#d1d5db" />
                    <Text style={styles.pillText}> Privacy</Text>
                </Pressable>
                <Pressable style={styles.pill}>
                    <Ionicons name="document-text-outline" size={14} color="#d1d5db" />
                    <Text style={styles.pillText}> Termini</Text>
                </Pressable>
            </View>

            <Modal visible={showReg} transparent animationType="fade" onRequestClose={() => setShowReg(false)}>
                <View style={styles.modalBackdrop} pointerEvents="box-none">
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Registrazione</Text>
                        <Text style={styles.modalBody}>La registrazione non è disponibile in questo prototipo. Puoi provare l’app con l’accesso demo.</Text>
                        <Button title="Chiudi" icon="close-outline" onPress={() => setShowReg(false)} />
                    </View>
                </View>
            </Modal>

            <Modal visible={showForgot} transparent animationType="fade" onRequestClose={() => setShowForgot(false)}>
                <View style={styles.modalBackdrop} pointerEvents="box-none">
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Recupero password</Text>
                        <Text style={styles.modalBody}>
                            Il recupero della password non è disponibile in questo prototipo.
                        </Text>
                        <Button title="Chiudi" icon="close-outline" onPress={() => setShowForgot(false)} />
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1, alignItems: "center", justifyContent: "center" },

    bgWrap: {
        ...StyleSheet.absoluteFill, // wrapper assoluto non interattivo
    },

    // sfondo pieno — non interattivo
    bgImg: {
        width: "100%",
        height: "100%",
        ...(Platform.OS === "web" ? ({ objectPosition: "50% 50%" } as any) : null),
    },

    // overlay scuro pieno — non interattivo
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: "rgba(0,0,0,0.6)",
    },

    card: {
        width: "92%",
        maxWidth: 520,
        padding: 18,
        borderRadius: 12,
        backgroundColor: "rgba(0,0,0,0.55)",
        borderWidth: 1,
        borderColor: COLORS.border,
        ...shadowLg,
    },

    title: {
        color: COLORS.text,
        fontSize: 22,
        fontWeight: "800",
        textAlign: "center",
        marginBottom: 14,
    },

    inputWrap: { position: "relative", marginTop: 8 },

    inputIcon: {
        position: "absolute",
        left: 14,
        top: 14,
        zIndex: 2, // sopra
        pointerEvents: "none", // non blocca i tap sull'input
    },

    input: {
        borderWidth: 1,
        borderColor: COLORS.border,
        backgroundColor: COLORS.bg,
        color: COLORS.text,
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 12,
        fontSize: 14,
        zIndex: 1,
    },
    // icona destra (occhio) sopra l'input
    inputIconRight: {
        position: "absolute",
        right: 14,
        top: 14,
        zIndex: 2,
    },

    inputError: { borderColor: COLORS.red },
    error: { color: COLORS.red, fontSize: 12, marginTop: 4 },

    rememberRow: { marginTop: 10, flexDirection: "row", alignItems: "center", gap: 10 },
    rememberText: { color: COLORS.muted, fontSize: 12 },

    secondaryRow: { marginTop: 12, alignItems: "center" },
    secondaryText: { color: COLORS.muted, fontSize: 12 },
    secondaryLinkRow: { flexDirection: "row", alignItems: "center" },
    secondaryLink: { color: COLORS.primary, fontWeight: "700" },

    // bottone demo sotto la card
    demoWrapper: { width: "92%", maxWidth: 520, marginTop: 16 },

    legalBar: {
        position: "absolute",
        flexDirection: "row",
        gap: 12,
    },
    pill: {
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.25)",
        borderRadius: 999,
        paddingVertical: 6,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
    },
    pillText: { color: "#d1d5db" },

    modalBackdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.45)",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    modalCard: {
        width: "100%",
        maxWidth: 480,
        borderRadius: 12,
        backgroundColor: COLORS.card,
        borderWidth: 1,
        borderColor: COLORS.border,
        padding: 16,
        gap: 12,
        ...shadowSm,
    },
    modalTitle: { color: COLORS.text, fontSize: 18, fontWeight: "800" },
    modalBody: { color: COLORS.muted },
});
