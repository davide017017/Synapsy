import React, { useRef, useState } from "react";
import { Alert, View, Text, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useAuth } from "@/context/AuthContext";
import { useUser } from "@/context/UserContext";
import Button from "@/components/shared/Button";
import Row from "./components/Row";
import AvatarPickerSheet from "./components/AvatarPickerSheet";
import ThemePickerSheet from "./components/ThemePickerSheet";
import { styles, COLORS } from "./styles";

export default function Profile() {
    const { profile, update } = useUser();
    const { logout } = useAuth();
    const insets = useSafeAreaInsets();
    const avatarRef = useRef<BottomSheetModal>(null);
    const themeRef = useRef<BottomSheetModal>(null);
    const [theme, setTheme] = useState("default");

    const demo = profile?.email === "demo@synapsy.app";
    const openAvatar = () => avatarRef.current?.present();
    const openTheme = () => themeRef.current?.present();

    // L'avatar scelto sulla PWA è un file immagine, non un'icona: in quel caso si mostra l'iniziale
    const avatarIcon = profile?.avatar && profile.avatar in Ionicons.glyphMap ? profile.avatar : null;
    const initial = (profile?.name || profile?.username || profile?.email || "S").trim().charAt(0).toUpperCase();

    const confirmLogout = () =>
        Alert.alert("Uscire da Synapsy?", undefined, [
            { text: "Annulla", style: "cancel" },
            { text: "Esci", style: "destructive", onPress: logout },
        ]);

    return (
        <View style={[styles.root, { paddingTop: insets.top }]}>
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>Profilo</Text>
                {demo && (
                    <View style={styles.banner}>
                        <Text style={styles.bannerText}>Questo è un account demo. I dati del profilo non possono essere modificati.</Text>
                    </View>
                )}
                <Pressable
                    onPress={openAvatar}
                    disabled={demo}
                    style={styles.avatarBtn}
                    accessibilityRole="button"
                    accessibilityLabel="Cambia avatar"
                >
                    {avatarIcon ? (
                        <Ionicons name={avatarIcon as any} size={52} color={COLORS.primary} />
                    ) : (
                        <Text style={styles.avatarText}>{initial}</Text>
                    )}
                </Pressable>
                <View style={styles.section}>
                    <Row label="Nome" value={profile?.name || ""} editable={!demo} onSave={(v) => update?.({ name: v })} />
                    <Row
                        label="Cognome"
                        value={profile?.surname || ""}
                        editable={!demo}
                        onSave={(v) => update?.({ surname: v })}
                    />
                    <Row
                        label="Username"
                        value={profile?.username || ""}
                        editable={!demo}
                        onSave={(v) => update?.({ username: v })}
                    />
                    <Row
                        label="Email"
                        value={profile?.email || ""}
                        editable={!demo}
                        onSave={(v) => update?.({ email: v })}
                    />
                    <Pressable onPress={openTheme} style={({ pressed }) => [styles.row, { borderBottomWidth: 0 }, pressed && { opacity: 0.96 }]}>
                        <Text style={styles.rowLabel}>Tema</Text>
                        <Text style={styles.rowValue}>{theme}</Text>
                    </Pressable>
                </View>
                <Button title="Esci" icon="log-out-outline" variant="danger" onPress={confirmLogout} />
            </ScrollView>
            <AvatarPickerSheet ref={avatarRef} />
            <ThemePickerSheet ref={themeRef} onPick={(t) => setTheme(t)} />
        </View>
    );
}
