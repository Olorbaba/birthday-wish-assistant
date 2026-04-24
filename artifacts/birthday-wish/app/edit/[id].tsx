import { router, useLocalSearchParams } from "expo-router";
import React from "react";
import { Alert, Platform, StyleSheet, Text, View } from "react-native";

import { BirthdayForm } from "@/components/BirthdayForm";
import { useBirthdays } from "@/context/BirthdaysContext";
import { useColors } from "@/hooks/useColors";

export default function EditBirthdayScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBirthday, updateBirthday, deleteBirthday } = useBirthdays();
  const birthday = id ? getBirthday(id) : undefined;

  if (!birthday) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Birthday not found.</Text>
      </View>
    );
  }

  const confirmDelete = () => {
    const doDelete = async () => {
      await deleteBirthday(birthday.id);
      router.back();
    };
    if (Platform.OS === "web") {
      doDelete();
      return;
    }
    Alert.alert(
      "Delete birthday?",
      `Remove ${birthday.name}'s birthday and cancel its reminder?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: doDelete },
      ],
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <BirthdayForm
        initial={birthday}
        submitLabel="Save changes"
        onSubmit={async (data) => {
          await updateBirthday(birthday.id, data);
          router.back();
        }}
        onDelete={confirmDelete}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
});
