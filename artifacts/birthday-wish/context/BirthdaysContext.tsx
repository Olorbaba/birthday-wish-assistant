import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  cancelNotification,
  scheduleBirthdayNotification,
} from "@/lib/notifications";
import type { Birthday } from "@/lib/types";

const STORAGE_KEY = "birthday-wish:birthdays:v1";

interface BirthdaysContextValue {
  birthdays: Birthday[];
  loading: boolean;
  addBirthday: (data: Omit<Birthday, "id" | "notificationId">) => Promise<void>;
  addBirthdaysBatch: (
    items: Omit<Birthday, "id" | "notificationId">[],
  ) => Promise<number>;
  updateBirthday: (
    id: string,
    data: Omit<Birthday, "id" | "notificationId">,
  ) => Promise<void>;
  deleteBirthday: (id: string) => Promise<void>;
  getBirthday: (id: string) => Birthday | undefined;
}

const BirthdaysContext = createContext<BirthdaysContextValue | null>(null);

function newId(): string {
  return Date.now().toString() + Math.random().toString(36).slice(2, 9);
}

function sortByNextOccurrence(list: Birthday[]): Birthday[] {
  const now = new Date();
  const yearNow = now.getUTCFullYear();
  const todayUtc = Date.UTC(
    yearNow,
    now.getUTCMonth(),
    now.getUTCDate(),
  );
  return [...list].sort((a, b) => {
    const aDate = (() => {
      const t = Date.UTC(yearNow, a.month - 1, a.day);
      return t < todayUtc ? Date.UTC(yearNow + 1, a.month - 1, a.day) : t;
    })();
    const bDate = (() => {
      const t = Date.UTC(yearNow, b.month - 1, b.day);
      return t < todayUtc ? Date.UTC(yearNow + 1, b.month - 1, b.day) : t;
    })();
    return aDate - bDate;
  });
}

export function BirthdaysProvider({ children }: { children: React.ReactNode }) {
  const [birthdays, setBirthdays] = useState<Birthday[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Birthday[];
          setBirthdays(sortByNextOccurrence(parsed));
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const persist = useCallback(async (list: Birthday[]) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }, []);

  const addBirthday = useCallback<BirthdaysContextValue["addBirthday"]>(
    async (data) => {
      const draft: Birthday = { ...data, id: newId(), notificationId: null };
      const notificationId = await scheduleBirthdayNotification(draft);
      const created: Birthday = { ...draft, notificationId };
      const next = sortByNextOccurrence([...birthdays, created]);
      setBirthdays(next);
      await persist(next);
    },
    [birthdays, persist],
  );

  const addBirthdaysBatch = useCallback<BirthdaysContextValue["addBirthdaysBatch"]>(
    async (items) => {
      const created: Birthday[] = [];
      for (const data of items) {
        const draft: Birthday = { ...data, id: newId(), notificationId: null };
        const notificationId = await scheduleBirthdayNotification(draft);
        created.push({ ...draft, notificationId });
      }
      const next = sortByNextOccurrence([...birthdays, ...created]);
      setBirthdays(next);
      await persist(next);
      return created.length;
    },
    [birthdays, persist],
  );

  const updateBirthday = useCallback<BirthdaysContextValue["updateBirthday"]>(
    async (id, data) => {
      const existing = birthdays.find((b) => b.id === id);
      if (!existing) return;
      await cancelNotification(existing.notificationId);
      const draft: Birthday = {
        ...existing,
        ...data,
        notificationId: null,
      };
      const notificationId = await scheduleBirthdayNotification(draft);
      const updated: Birthday = { ...draft, notificationId };
      const next = sortByNextOccurrence(
        birthdays.map((b) => (b.id === id ? updated : b)),
      );
      setBirthdays(next);
      await persist(next);
    },
    [birthdays, persist],
  );

  const deleteBirthday = useCallback<BirthdaysContextValue["deleteBirthday"]>(
    async (id) => {
      const existing = birthdays.find((b) => b.id === id);
      if (existing) await cancelNotification(existing.notificationId);
      const next = birthdays.filter((b) => b.id !== id);
      setBirthdays(next);
      await persist(next);
    },
    [birthdays, persist],
  );

  const getBirthday = useCallback(
    (id: string) => birthdays.find((b) => b.id === id),
    [birthdays],
  );

  const value = useMemo<BirthdaysContextValue>(
    () => ({
      birthdays,
      loading,
      addBirthday,
      addBirthdaysBatch,
      updateBirthday,
      deleteBirthday,
      getBirthday,
    }),
    [
      birthdays,
      loading,
      addBirthday,
      addBirthdaysBatch,
      updateBirthday,
      deleteBirthday,
      getBirthday,
    ],
  );

  return (
    <BirthdaysContext.Provider value={value}>
      {children}
    </BirthdaysContext.Provider>
  );
}

export function useBirthdays(): BirthdaysContextValue {
  const ctx = useContext(BirthdaysContext);
  if (!ctx) throw new Error("useBirthdays must be used inside BirthdaysProvider");
  return ctx;
}
