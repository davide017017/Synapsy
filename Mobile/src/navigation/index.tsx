// React Navigation: AuthStack + AppTabs (Home • Panoramica • [+] • Liste • Profilo)
// Il + apre la modale "nuova transazione" sopra la schermata corrente
import React from "react";
import { Pressable, Platform, StatusBar } from "react-native";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator, BottomTabBarButtonProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { useTransactionForm } from "../context/TransactionFormContext";
import { COLORS, TYPE } from "../theme/tokens";

import Home from "../screens/Home";
import Panoramica from "../screens/Panoramica";
import Liste from "../screens/Liste";
import Profile from "../screens/Profile";
import Login from "../screens/Login";

// Il + non ha una schermata propria
const NoScreen = () => null;

function BigMintAddButton(props: BottomTabBarButtonProps) {
    const { openCreate } = useTransactionForm();
    return (
        <Pressable
            {...props}
            onPress={openCreate}
            style={({ pressed }) => [
                {
                    justifyContent: "center",
                    alignItems: "center",
                    top: -12,
                    width: 64,
                    height: 64,
                    borderRadius: 999,
                    backgroundColor: COLORS.primary,
                    ...(Platform.OS === "ios"
                        ? {
                              shadowColor: "#000",
                              shadowOpacity: 0.25,
                              shadowRadius: 10,
                              shadowOffset: { width: 0, height: 6 },
                          }
                        : { elevation: 6 }),
                    opacity: pressed ? 0.9 : 1,
                },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Aggiungi transazione"
        >
            <Ionicons name="add" size={28} color={COLORS.onPrimary} />
        </Pressable>
    );
}

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Header e sfondi scuri per tutte le schermate
const navigationTheme = {
    ...DarkTheme,
    colors: {
        ...DarkTheme.colors,
        primary: COLORS.primary,
        background: COLORS.bg,
        card: COLORS.bg,
        text: COLORS.text,
        border: COLORS.border,
    },
};

function AppTabs() {
    // Spazio per la home indicator di iPhone
    const bottom = Math.max(useSafeAreaInsets().bottom, 8);
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarShowLabel: true,
                tabBarActiveTintColor: COLORS.primary,
                tabBarInactiveTintColor: COLORS.muted,
                tabBarStyle: {
                    backgroundColor: COLORS.bg,
                    borderTopColor: COLORS.border,
                    height: 56 + bottom,
                    paddingBottom: bottom,
                    paddingTop: 6,
                },
                tabBarLabelStyle: { ...TYPE.mono, fontSize: 10, fontWeight: "600" },
                tabBarIcon: ({ color, size, focused }) => {
                    switch (route.name) {
                        case "Home":
                            return <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />;
                        case "Panoramica":
                            return (
                                <Ionicons
                                    name={focused ? "stats-chart" : "stats-chart-outline"}
                                    size={size}
                                    color={color}
                                />
                            );
                        case "Liste":
                            return <Ionicons name={focused ? "list" : "list-outline"} size={size} color={color} />;
                        case "Profilo":
                            return <Ionicons name={focused ? "person" : "person-outline"} size={size} color={color} />;
                        default:
                            return null;
                    }
                },
            })}
        >
            <Tab.Screen name="Home" component={Home} options={{ title: "Home" }} />
            <Tab.Screen name="Panoramica" component={Panoramica} options={{ title: "Panoramica" }} />
            <Tab.Screen
                name="QuickAdd"
                component={NoScreen}
                options={{
                    title: "",
                    tabBarLabel: "",
                    tabBarIcon: () => null,
                    tabBarButton: (props) => <BigMintAddButton {...props} />,
                }}
            />
            <Tab.Screen name="Liste" component={Liste} options={{ title: "Transazioni", tabBarLabel: "Liste", headerShown: true }} />
            <Tab.Screen name="Profilo" component={Profile} options={{ title: "Profilo" }} />
        </Tab.Navigator>
    );
}

export default function Navigation() {
    const { token } = useAuth();
    return (
        <NavigationContainer theme={navigationTheme}>
            <StatusBar barStyle="light-content" />
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {token ? (
                    <Stack.Screen name="AppTabs" component={AppTabs} />
                ) : (
                    <Stack.Screen name="Login" component={Login} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}
