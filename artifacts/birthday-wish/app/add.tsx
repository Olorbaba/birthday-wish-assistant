import { router } from "expo-router";
import React from "react";
import { View } from "react-native";

import { BirthdayForm } from "@/components/BirthdayForm";
import { useBirthdays } from "@/context/BirthdaysContext";
import { useColors } from "@/hooks/useColors";

export default function AddBirthdayScreen() {
  const colors = useColors();
  const { addBirthday } = useBirthdays();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <BirthdayForm
        submitLabel="Save birthday"
        onSubmit={async (data) => {
          await addBirthday(data);
          router.back();
        }}
      />
    </View>
  );
}
