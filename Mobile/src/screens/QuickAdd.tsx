import { View, Text } from "react-native";
import { COLORS } from "../theme/tokens";

export default function QuickAdd() {
    return (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 6 }}>
            <Text style={{ color: COLORS.text, fontSize: 18, fontWeight: "800" }}>Nuova transazione</Text>
            <Text style={{ color: COLORS.muted, textAlign: "center" }}>Disponibile a breve.</Text>
        </View>
    );
}
