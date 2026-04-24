import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { AppState, Platform } from "react-native";

export type NotificationStatus = "granted" | "denied" | "unsupported" | "loading";

export function useNotificationStatus(): NotificationStatus {
  const [status, setStatus] = useState<NotificationStatus>("loading");

  useEffect(() => {
    if (Platform.OS === "web") {
      setStatus("unsupported");
      return;
    }
    let mounted = true;
    const check = async () => {
      try {
        const settings = await Notifications.getPermissionsAsync();
        if (!mounted) return;
        setStatus(settings.granted ? "granted" : "denied");
      } catch {
        if (mounted) setStatus("denied");
      }
    };
    check();
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active") check();
    });
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  return status;
}
