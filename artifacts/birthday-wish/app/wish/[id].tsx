import { Feather } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useBirthdays } from "@/context/BirthdaysContext";
import { useColors } from "@/hooks/useColors";
import { RELATIONSHIP_LABEL } from "@/lib/types";
import { generateWishes } from "@/lib/wishes";

export default function WishScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getBirthday } = useBirthdays();
  const birthday = id ? getBirthday(id) : undefined;

  const [wishes, setWishes] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    if (!birthday) return;
    setLoading(true);
    setError(null);
    setSelected(null);
    setCopied(false);
    try {
      const result = await generateWishes(birthday.name, birthday.relationship);
      setWishes(result);
    } catch {
      setError("Couldn't generate wishes. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [birthday]);

  useEffect(() => {
    load();
  }, [load]);

  if (!birthday) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>Birthday not found.</Text>
      </View>
    );
  }

  const handleSelect = (i: number) => {
    if (Platform.OS !== "web") Haptics.selectionAsync();
    setSelected(i);
    setCopied(false);
  };

  const activeMessage =
    selected !== null && wishes ? wishes[selected] : null;

  const handleCopy = async () => {
    if (!activeMessage) return;
    await Clipboard.setStringAsync(activeMessage);
    setCopied(true);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setTimeout(() => setCopied(false), 1800);
  };

  const handleShare = async () => {
    if (!activeMessage) return;
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    try {
      await Share.share({ message: activeMessage });
    } catch {
      // ignore cancel
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.container}
    >
      <View
        style={[
          styles.banner,
          {
            backgroundColor: colors.secondary,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.bannerLabel, { color: colors.mutedForeground }]}>
          TODAY
        </Text>
        <Text style={[styles.bannerName, { color: colors.foreground }]}>
          {birthday.name}'s birthday 🎉
        </Text>
        <Text style={[styles.bannerMeta, { color: colors.mutedForeground }]}>
          {RELATIONSHIP_LABEL[birthday.relationship]}
        </Text>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
        Pick a wish
      </Text>
      <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
        Two AI-crafted options tailored to your relationship.
      </Text>

      {loading && (
        <View style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primary} />
          <Text style={{ color: colors.mutedForeground, marginTop: 12 }}>
            Writing wishes...
          </Text>
        </View>
      )}

      {error && !loading && (
        <View style={styles.errorWrap}>
          <Text style={{ color: colors.destructive, textAlign: "center" }}>
            {error}
          </Text>
          <Pressable
            onPress={load}
            style={({ pressed }) => [
              styles.retryBtn,
              {
                backgroundColor: colors.primary,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Text style={{ color: colors.primaryForeground, fontFamily: "Inter_600SemiBold" }}>
              Try again
            </Text>
          </Pressable>
        </View>
      )}

      {wishes && !loading && !error && (
        <View style={{ gap: 12 }}>
          {wishes.map((msg, i) => {
            const active = selected === i;
            return (
              <Pressable
                key={i}
                onPress={() => handleSelect(i)}
                style={({ pressed }) => [
                  styles.wishCard,
                  {
                    backgroundColor: active ? colors.primary : colors.card,
                    borderColor: active ? colors.primary : colors.border,
                    opacity: pressed ? 0.92 : 1,
                  },
                ]}
              >
                <View style={styles.wishHeader}>
                  <Text
                    style={[
                      styles.wishLabel,
                      {
                        color: active
                          ? "rgba(255,255,255,0.85)"
                          : colors.mutedForeground,
                      },
                    ]}
                  >
                    OPTION {i + 1}
                  </Text>
                  {active && (
                    <Feather
                      name="check-circle"
                      size={18}
                      color={colors.primaryForeground}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.wishText,
                    {
                      color: active
                        ? colors.primaryForeground
                        : colors.foreground,
                    },
                  ]}
                >
                  {msg}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={load}
            style={({ pressed }) => [
              styles.regenBtn,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Feather name="refresh-cw" size={14} color={colors.primary} />
            <Text style={{ color: colors.primary, fontFamily: "Inter_500Medium" }}>
              Regenerate
            </Text>
          </Pressable>

          <View style={styles.actionRow}>
            <Pressable
              onPress={handleCopy}
              disabled={!activeMessage}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: colors.secondary,
                  borderColor: colors.border,
                  opacity: !activeMessage ? 0.5 : pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather
                name={copied ? "check" : "copy"}
                size={18}
                color={colors.secondaryForeground}
              />
              <Text
                style={[
                  styles.actionText,
                  { color: colors.secondaryForeground },
                ]}
              >
                {copied ? "Copied!" : "Copy"}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleShare}
              disabled={!activeMessage}
              style={({ pressed }) => [
                styles.actionBtn,
                styles.actionPrimary,
                {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                  opacity: !activeMessage ? 0.5 : pressed ? 0.85 : 1,
                },
              ]}
            >
              <Feather name="share-2" size={18} color={colors.primaryForeground} />
              <Text
                style={[
                  styles.actionText,
                  { color: colors.primaryForeground },
                ]}
              >
                Share
              </Text>
            </Pressable>
          </View>

          {!activeMessage && (
            <Text
              style={{
                color: colors.mutedForeground,
                textAlign: "center",
                fontFamily: "Inter_400Regular",
                fontSize: 13,
                marginTop: 4,
              }}
            >
              Tap a wish to copy or share it.
            </Text>
          )}
        </View>
      )}

      <View style={{ height: 32 }} />
      <Pressable
        onPress={() => router.back()}
        style={({ pressed }) => [styles.dismissBtn, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Text style={{ color: colors.mutedForeground, fontFamily: "Inter_500Medium" }}>
          Close
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 60, gap: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  banner: {
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
  },
  bannerLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
  },
  bannerName: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    marginTop: 4,
  },
  bannerMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    marginTop: 6,
  },
  sectionSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    marginTop: -8,
  },
  loadingWrap: {
    paddingVertical: 60,
    alignItems: "center",
  },
  errorWrap: {
    paddingVertical: 30,
    alignItems: "center",
    gap: 14,
  },
  retryBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  wishCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 8,
  },
  wishHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wishLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
  },
  wishText: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    lineHeight: 24,
  },
  regenBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  actionPrimary: {},
  actionText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  dismissBtn: {
    alignItems: "center",
    paddingVertical: 8,
  },
});
