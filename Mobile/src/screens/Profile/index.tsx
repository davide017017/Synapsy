import React from "react";
import { Alert, View, Text, ScrollView } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { useUser } from "@/context/UserContext";
import Button from "@/components/shared/Button";
import Card from "@/components/shared/Card";
import Screen from "@/components/shared/Screen";
import Row from "./components/Row";
import { styles } from "./styles";

export default function Profile() {
    const { profile } = useUser();
    const { logout } = useAuth();

    const demo = profile?.email === "demo@synapsy.app";

    const initial = (profile?.name || profile?.username || profile?.email || "S").trim().charAt(0).toUpperCase();

    const confirmLogout = () =>
        Alert.alert("Uscire da Synapsy?", undefined, [
            { text: "Annulla", style: "cancel" },
            { text: "Esci", style: "destructive", onPress: logout },
        ]);

    return (
        <Screen>
            <ScrollView contentContainerStyle={styles.content}>
                <View>
                    <Text style={styles.title}>Profilo</Text>
                    <Text style={styles.subtitle}>{"// account settings · user config"}</Text>
                </View>
                {demo && (
                    <View style={styles.banner}>
                        <Text style={styles.bannerText}>Questo è un account demo. I dati del profilo non possono essere modificati.</Text>
                    </View>
                )}
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initial}</Text>
                </View>
                <Card style={styles.section}>
                    <Row label="Nome" value={profile?.name} />
                    <Row label="Cognome" value={profile?.surname} />
                    <Row label="Username" value={profile?.username} />
                    <Row label="Email" value={profile?.email} last />
                </Card>
                <Button title="Esci" icon="log-out-outline" variant="danger" onPress={confirmLogout} />
            </ScrollView>
        </Screen>
    );
}
