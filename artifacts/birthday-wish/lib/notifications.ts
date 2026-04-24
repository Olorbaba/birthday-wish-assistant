import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Birthday } from "./types";

let configured = false;

export function configureNotifications() {
  if (configured) return;
  configured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function ensurePermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;
  if (
    settings.ios?.status ===
    Notifications.IosAuthorizationStatus.PROVISIONAL
  ) {
    return true;
  }
  const req = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: true,
    },
  });
  return req.granted;
}

/**
 * Get the next occurrence (Date) of month/day at exactly 00:00 UTC.
 * If the date has already passed this year, returns next year's date.
 */
export function nextBirthdayDateUTC(month: number, day: number): Date {
  const now = new Date();
  const yearNow = now.getUTCFullYear();
  let target = new Date(Date.UTC(yearNow, month - 1, day, 0, 0, 0, 0));
  if (target.getTime() <= now.getTime()) {
    target = new Date(Date.UTC(yearNow + 1, month - 1, day, 0, 0, 0, 0));
  }
  return target;
}

export async function scheduleBirthdayNotification(
  birthday: Birthday,
): Promise<string | null> {
  if (Platform.OS === "web") return null;

  const ok = await ensurePermissions();
  if (!ok) return null;

  const fireDate = nextBirthdayDateUTC(birthday.month, birthday.day);

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Today is ${birthday.name}'s birthday 🎉`,
        body: "Tap to pick a wish to send",
        data: { birthdayId: birthday.id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireDate,
      },
    });
    return id;
  } catch {
    return null;
  }
}

export async function cancelNotification(id: string | null | undefined) {
  if (!id || Platform.OS === "web") return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // ignore
  }
}
