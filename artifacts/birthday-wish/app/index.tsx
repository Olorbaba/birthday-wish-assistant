import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BirthdayCard } from "@/components/BirthdayCard";
import { EmptyState } from "@/components/EmptyState";
import { useBirthdays } from "@/context/BirthdaysContext";
import { useColors } from "@/hooks/useColors";
import { useNotificationStatus } from "@/hooks/useNotificationStatus";
import type { Birthday } from "@/lib/types";

function isToday(b: Birthday): boolean {
  const now = new Date();
  return (
    now.getUTCMonth() + 1 === b.month && now.getUTCDate() === b.day
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { birthdays, loading } = useBirthdays();
  const notifStatus = useNotificationStatus();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const { today, upcoming } = useMemo(() => {
    const today: Birthday[] = [];
    const upcoming: Birthday[] = [];
    for (const b of birthdays) {
      if (isToday(b)) today.push(b);
      else upcoming.push(b);
    }
    return { today, upcoming };
  }, [birthdays]);

  const notifBadge = (() => {
    if (notifStatus === "granted") {
      return {
        bg: colors.secondary,
        fg: colors.secondaryForeground,
        icon: "bell" as const,
        label: "Notifications enabled",
      };
    }
    if (notifStatus === "denied") {
      return {
        bg: "#fee2e2",
        fg: "#991b1b",
        icon: "bell-off" as const,
        label: "Notifications off",
      };
    }
    if (notifStatus === "unsupported") {
      return {
        bg: colors.secondary,
        fg: colors.mutedForeground,
        icon: "bell-off" as const,
        label: "Use mobile device for alerts",
      };
    }
    return null;
  })();

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 12 }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            Birthday Wish Assistant
          </Text>
          <Text style={[styles.title, { color: colors.foreground }]}>
            🎂 Birthdays
          </Text>
        </View>
        <Pressable
          onPress={() => router.push("/import")}
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: colors.secondary,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Feather name="upload" size={20} color={colors.secondaryForeground} />
        </Pressable>
        <Pressable
          onPress={() => router.push("/add")}
          style={({ pressed }) => [
            styles.iconBtn,
            {
              backgroundColor: colors.primary,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Feather name="plus" size={22} color={colors.primaryForeground} />
        </Pressable>
      </View>

      {notifBadge && (
        <View style={styles.badgeRow}>
          <View
            style={[
              styles.badge,
              { backgroundColor: notifBadge.bg },
            ]}
          >
            <Feather name={notifBadge.icon} size={13} color={notifBadge.fg} />
            <Text style={[styles.badgeText, { color: notifBadge.fg }]}>
              {notifBadge.label}
            </Text>
          </View>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : birthdays.length === 0 ? (
        <EmptyState />
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: bottomPad + 24 },
          ]}
        >
          {today.length > 0 && (
            <View style={styles.section}>
              <Text
                style={[styles.sectionTitle, { color: colors.foreground }]}
              >
                🎉 Today's Birthdays
              </Text>
              {today.map((b, i) => (
                <View key={b.id} style={i > 0 ? styles.gap : undefined}>
                  <BirthdayCard birthday={b} />
                </View>
              ))}
            </View>
          )}

          {upcoming.length > 0 && (
            <View
              style={[
                styles.section,
                today.length > 0 && { marginTop: 24 },
              ]}
            >
              <Text
                style={[styles.sectionTitle, { color: colors.foreground }]}
              >
                ⏳ Upcoming Birthdays
              </Text>
              {upcoming.map((b, i) => (
                <View key={b.id} style={i > 0 ? styles.gap : undefined}>
                  <BirthdayCard birthday={b} />
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 10,
  },
  greeting: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 30,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeRow: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: "row",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  section: {},
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    marginBottom: 12,
  },
  gap: { marginTop: 12 },
});
