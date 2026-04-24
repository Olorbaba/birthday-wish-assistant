import { Feather } from "@expo/vector-icons";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useColors } from "@/hooks/useColors";
import {
  RELATIONSHIPS,
  type Birthday,
  type Relationship,
} from "@/lib/types";

interface Props {
  initial?: Birthday;
  submitLabel: string;
  onSubmit: (data: {
    name: string;
    month: number;
    day: number;
    relationship: Relationship;
  }) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function BirthdayForm({ initial, submitLabel, onSubmit, onDelete }: Props) {
  const colors = useColors();

  const [name, setName] = useState(initial?.name ?? "");
  const [date, setDate] = useState<Date>(() => {
    const d = new Date();
    if (initial) {
      d.setMonth(initial.month - 1);
      d.setDate(initial.day);
    }
    return d;
  });
  const [relationship, setRelationship] = useState<Relationship>(
    initial?.relationship ?? "close_friend",
  );
  const [showPicker, setShowPicker] = useState(Platform.OS === "ios");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDateChange = (
    _event: DateTimePickerEvent,
    selected?: Date,
  ) => {
    if (Platform.OS === "android") {
      setShowPicker(false);
    }
    if (selected) setDate(selected);
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("Please enter a name");
      return;
    }
    setError(null);
    setSubmitting(true);
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      await onSubmit({
        name: name.trim(),
        month: date.getMonth() + 1,
        day: date.getDate(),
        relationship,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>NAME</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Their name"
          placeholderTextColor={colors.mutedForeground}
          style={[
            styles.input,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.foreground,
            },
          ]}
          returnKeyType="done"
        />
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          BIRTHDAY
        </Text>
        {Platform.OS === "android" && (
          <Pressable
            onPress={() => setShowPicker(true)}
            style={({ pressed }) => [
              styles.input,
              styles.dateButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Feather name="calendar" size={18} color={colors.primary} />
            <Text style={{ color: colors.foreground, fontFamily: "Inter_500Medium", fontSize: 16 }}>
              {MONTHS_LONG[date.getMonth()]} {date.getDate()}
            </Text>
          </Pressable>
        )}
        {showPicker && (
          <View
            style={
              Platform.OS === "ios"
                ? [styles.iosPickerWrap, { backgroundColor: colors.card, borderColor: colors.border }]
                : undefined
            }
          >
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={handleDateChange}
              themeVariant="light"
            />
          </View>
        )}
        <Text
          style={[styles.helper, { color: colors.mutedForeground }]}
        >
          You'll be reminded at 12:00 AM GMT on this date each year.
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.mutedForeground }]}>
          RELATIONSHIP
        </Text>
        <View style={styles.chipRow}>
          {RELATIONSHIPS.map((r) => {
            const active = relationship === r.value;
            return (
              <Pressable
                key={r.value}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync();
                  setRelationship(r.value);
                }}
                style={({ pressed }) => [
                  styles.chip,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <Feather
                  name={r.icon as React.ComponentProps<typeof Feather>["name"]}
                  size={15}
                  color={active ? colors.primaryForeground : colors.primary}
                />
                <Text
                  style={[
                    styles.chipText,
                    {
                      color: active
                        ? colors.primaryForeground
                        : colors.foreground,
                    },
                  ]}
                >
                  {r.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {error && (
        <Text style={[styles.error, { color: colors.destructive }]}>{error}</Text>
      )}

      <Pressable
        onPress={handleSubmit}
        disabled={submitting}
        style={({ pressed }) => [
          styles.submit,
          {
            backgroundColor: colors.primary,
            opacity: pressed || submitting ? 0.85 : 1,
          },
        ]}
      >
        <Text style={[styles.submitText, { color: colors.primaryForeground }]}>
          {submitting ? "Saving..." : submitLabel}
        </Text>
      </Pressable>

      {onDelete && (
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => [
            styles.deleteBtn,
            { opacity: pressed ? 0.6 : 1 },
          ]}
        >
          <Feather name="trash-2" size={16} color={colors.destructive} />
          <Text style={[styles.deleteText, { color: colors.destructive }]}>
            Delete birthday
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 60,
    gap: 24,
  },
  section: { gap: 10 },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 1,
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 16,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iosPickerWrap: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    alignItems: "center",
  },
  helper: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  error: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  submit: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  submitText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
  },
  deleteText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
});
