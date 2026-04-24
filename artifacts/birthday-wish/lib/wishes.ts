import Constants from "expo-constants";
import type { Relationship } from "./types";

function getApiBase(): string {
  const domain =
    process.env.EXPO_PUBLIC_DOMAIN ??
    Constants.expoConfig?.extra?.["EXPO_PUBLIC_DOMAIN"];
  if (domain) return `https://${domain}/api`;
  return "/api";
}

export async function generateWishes(
  name: string,
  relationship: Relationship,
): Promise<string[]> {
  const url = `${getApiBase()}/wishes/generate`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, relationship }),
  });
  if (!res.ok) {
    throw new Error(`Failed to generate wishes: ${res.status}`);
  }
  const data = (await res.json()) as { messages?: string[] };
  if (!data.messages || data.messages.length < 2) {
    throw new Error("Invalid response");
  }
  return data.messages;
}
