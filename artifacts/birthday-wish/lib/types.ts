export type Relationship =
  | "family"
  | "close_friend"
  | "casual_friend"
  | "colleague"
  | "boss";

export const RELATIONSHIPS: { value: Relationship; label: string; icon: string }[] = [
  { value: "family", label: "Family", icon: "heart" },
  { value: "close_friend", label: "Close Friend", icon: "users" },
  { value: "casual_friend", label: "Casual Friend", icon: "smile" },
  { value: "colleague", label: "Colleague", icon: "briefcase" },
  { value: "boss", label: "Boss", icon: "award" },
];

export const RELATIONSHIP_LABEL: Record<Relationship, string> = {
  family: "Family",
  close_friend: "Close Friend",
  casual_friend: "Casual Friend",
  colleague: "Colleague",
  boss: "Boss",
};

export interface Birthday {
  id: string;
  name: string;
  // ISO month/day. Stored as month (1-12) and day (1-31).
  month: number;
  day: number;
  relationship: Relationship;
  notificationId?: string | null;
}
