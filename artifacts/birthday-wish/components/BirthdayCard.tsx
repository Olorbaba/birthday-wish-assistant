import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";
import { RELATIONSHIP_LABEL, type Birthday } from "@/lib/types";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function daysUntil(month: number, day: number): number {
  const now = new Date();
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  let target = Date.UTC(now.getUTCFullYear(), month - 1, day);
  if (target < todayUtc) {
    target = Date.UTC(now.getUTCFullYear() + 1, month - 1, day);
  }
  return Math.round((target - todayUtc) / (1000 * 60 * 60 * 24));
}

export function BirthdayCard({ birthday }: { birthday: Birthday }) {
  const colors = useColors();
  const days = daysUntil(birthday.month, birthday.day);
  const isToday = days === 0;
  const label =
    days === 0
      ? "Today"
      : days === 1
        ? "Tomorrow"
        : `in ${days} days`;

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    router.push({ pathname: "/wish/[id]", params: { id: birthday.id } });
  };

  const handleEdit = () => {
    router.push({ pathname: "/edit/[id]", params: { id: birthday.id } });
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: isToday ? colors.primary : colors.card,
          borderColor: isToday ? colors.primary : colors.border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View
        style={[
          styles.dateBox,
          {
            backgroundColor: isToday
              ? "rgba(255,255,255,0.25)"
              : colors.secondary,
          },
        ]}
      >
        <Text
          style={[
            styles.dateMonth,
            { color: isToday ? colors.primaryForeground : colors.secondaryForeground },
          ]}
        >
          {MONTHS[birthday.month - 1]}
        </Text>
        <Text
          style={[
            styles.dateDay,
            { color: isToday ? colors.primaryForeground : colors.secondaryForeground },
          ]}
        >
          {birthday.day}
        </Text>
      </View>

      <View style={styles.body}>
        <Text
          style={[
            styles.name,
            { color: isToday ? colors.primaryForeground : colors.foreground },
          ]}
          numberOfLines={1}
        >
          {birthday.name}
        </Text>
        <Text
          style={[
            styles.meta,
            {
              color: isToday
                ? "rgba(255,255,255,0.85)"
                : colors.mutedForeground,
            },
          ]}
        >
          {RELATIONSHIP_LABEL[birthday.relationship]} · {label}
        </Text>
      </View>

      <Pressable
        onPress={handleEdit}
        hitSlop={12}
        style={({ pressed }) => [
          styles.editBtn,
          { opacity: pressed ? 0.6 : 1 },
        ]}
      >
        <Feather
          name="edit-2"
          size={18}
          color={isToday ? colors.primaryForeground : colors.mutedForeground}
        />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
    gap: 14,
  },
  dateBox: {
    width: 56,
    height: 64,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  dateMonth: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  dateDay: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginTop: 2,
  },
  body: { flex: 1 },
  name: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
  },
  meta: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 3,
  },
  editBtn: {
    padding: 6,
  },
});
