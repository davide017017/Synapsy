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
    Pressable,
    Platform,
    type TextInputInstance,
} from "react-native";
import axios from "axios";
import { useForm, Controller } from "react-hook-form";
import { Ionicons } from "@expo/vector-icons";
import Button from "../components/shared/Button";
import { COLORS } from "../theme/tokens";
import { shadowLg } from "../ui/shadow";
import { useAuth } from "../context/AuthContext";
import { toApiError } from "../lib/errors";

type FormData = { email: string; password: string };
type IoniconName = React.ComponentProps<typeof Ionicons>["name"];

export default function Login() {
    const { login } = useAuth();
    const pwdRef = useRef<TextInputInstance>(null);

    const [serverError, setServerError] = useState<string | null>(null);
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

    const [demoLoading, setDemoLoading] = useState(false);
    const busy = isSubmitting || demoLoading;

    const signIn = async (email: string, password: string) => {
        setServerError(null);
        Keyboard.dismiss();
        try {
            await login(email, password);
        } catch (e) {
            const rejected = axios.isAxiosError(e) && [401, 422].includes(e.response?.status ?? 0);
            setServerError(
                rejected ? "Credenziali non valide" : toApiError(e, "Accesso non riuscito. Riprova tra poco.").message,
            );
        }
    };

    const onSubmit = handleSubmit((data) => signIn(data.email.trim(), data.password));

    const handleDemoLogin = async () => {
        setDemoLoading(true);
        await signIn("demo@synapsy.app", "demo");
        setDemoLoading(false);
    };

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

                {serverError ? <Text style={[styles.error, { marginTop: 6 }]}>{serverError}</Text> : null}

                <Button
                    title={isSubmitting ? "Accesso…" : "Accedi"}
                    icon="enter-outline"
                    onPress={() => onSubmit()}
                    disabled={busy}
                    style={{ marginTop: 10 }}
                />
                {busy ? <ActivityIndicator color="#fff" style={{ marginTop: 10 }} /> : null}

            </View>

            <Button
                title="Entra come Demo"
                icon="key-outline"
                onPress={handleDemoLogin}
                disabled={busy}
                variant="outline"
                style={styles.demoWrapper}
            />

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

    // bottone demo sotto la card
    demoWrapper: { width: "92%", maxWidth: 520, marginTop: 16 },

});
