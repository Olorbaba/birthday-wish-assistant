import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useBirthdays } from "@/context/BirthdaysContext";
import { useColors } from "@/hooks/useColors";
import { parseCSV } from "@/lib/csv";

const SAMPLE = `Name,Date of Birth,Relationship
John Doe,1990-04-15,Family
Sarah Lee,06/22,Close Friend
Mike Patel,Sep 3,Colleague
Priya Singh,12/01,Boss`;

export default function ImportScreen() {
  const colors = useColors();
  const { addBirthdaysBatch } = useBirthdays();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const pickFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ["text/csv", "text/comma-separated-values", "text/plain", "*/*"],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.[0]) return;
      const asset = res.assets[0];
      let content = "";
      if (Platform.OS === "web") {
        const r = await fetch(asset.uri);
        content = await r.text();
      } else {
        content = await FileSystem.readAsStringAsync(asset.uri);
      }
      setText(content);
    } catch (err) {
      Alert.alert("Couldn't open file", String(err));
    }
  };

  const handleImport = async () => {
    if (!text.trim()) {
      Alert.alert("No data", "Paste CSV text or pick a file first.");
      return;
    }
    setBusy(true);
    try {
      const result = parseCSV(text);
      if (result.rows.length === 0) {
        Alert.alert(
          "No valid rows",
          result.errors.length > 0
            ? result.errors.slice(0, 3).map((e) => `Line ${e.line}: ${e.reason}`).join("\n")
            : "Make sure your CSV has Name, Date, Relationship columns.",
        );
        setBusy(false);
        return;
      }
      const added = await addBirthdaysBatch(result.rows);
      const errMsg =
        result.errors.length > 0
          ? `\n\nSkipped ${result.errors.length} invalid row(s).`
          : "";
      Alert.alert("Imported", `Added ${added} birthday${added === 1 ? "" : "s"}.${errMsg}`, [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (err) {
      Alert.alert("Import failed", String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.label, { color: colors.foreground }]}>
        📥 Import birthdays from CSV
      </Text>
      <Text style={[styles.help, { color: colors.mutedForeground }]}>
        Columns: Name, Date of Birth, Relationship (Family / Close Friend /
        Casual Friend / Colleague / Boss). Dates can be YYYY-MM-DD, MM/DD, or
        "April 15".
      </Text>

      <Pressable
        onPress={pickFile}
        style={({ pressed }) => [
          styles.pickBtn,
          {
            backgroundColor: colors.secondary,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Feather name="upload" size={18} color={colors.secondaryForeground} />
        <Text
          style={[styles.pickBtnText, { color: colors.secondaryForeground }]}
        >
          Pick CSV file
        </Text>
      </Pressable>

      <Text style={[styles.label, { color: colors.foreground, marginTop: 18 }]}>
        Or paste CSV text
      </Text>
      <TextInput
        value={text}
        onChangeText={setText}
        multiline
        placeholder={SAMPLE}
        placeholderTextColor={colors.mutedForeground}
        style={[
          styles.textarea,
          {
            color: colors.foreground,
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      />

      <Pressable
        onPress={() => setText(SAMPLE)}
        style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1, marginTop: 8 }]}
      >
        <Text style={[styles.linkText, { color: colors.primary }]}>
          Use sample data
        </Text>
      </Pressable>

      <Pressable
        onPress={handleImport}
        disabled={busy}
        style={({ pressed }) => [
          styles.importBtn,
          {
            backgroundColor: colors.primary,
            opacity: busy || pressed ? 0.85 : 1,
          },
        ]}
      >
        {busy ? (
          <ActivityIndicator color={colors.primaryForeground} />
        ) : (
          <>
            <Feather name="download" size={18} color={colors.primaryForeground} />
            <Text
              style={[styles.importBtnText, { color: colors.primaryForeground }]}
            >
              Import birthdays
            </Text>
          </>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  label: { fontFamily: "Inter_600SemiBold", fontSize: 15, marginBottom: 6 },
  help: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 16,
  },
  pickBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  pickBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  textarea: {
    minHeight: 180,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlignVertical: "top",
  },
  linkText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  importBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 20,
  },
  importBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 16 },
});
