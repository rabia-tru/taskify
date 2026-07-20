import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GoalsProvider } from "./_context/GoalsContext";

export default function Layout() {
  const insets = useSafeAreaInsets();
  
  return (
    <GoalsProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            ...styles.tabBar,
            height: 60 + insets.bottom,
            paddingBottom: insets.bottom > 0 ? insets.bottom : 10,
          },
          tabBarActiveTintColor: "#FF6C22",
          tabBarInactiveTintColor: "#7D7F88",
          tabBarLabelStyle: styles.tabBarLabel,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: "Explore",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="compass" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="mygoals"
          options={{
            title: "My Goals",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="trophy" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="components/CalendarStrip"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="components/Header"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="components/TaskList"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </GoalsProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: "#0D0E12",
    borderTopWidth: 1,
    borderTopColor: "#1F2026",
    paddingTop: 10,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: "500",
  },
});