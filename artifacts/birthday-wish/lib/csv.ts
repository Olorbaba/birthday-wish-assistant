import type { Relationship } from "./types";

export interface ParsedRow {
  name: string;
  month: number;
  day: number;
  relationship: Relationship;
}

export interface CSVParseResult {
  rows: ParsedRow[];
  errors: { line: number; reason: string }[];
}

const RELATIONSHIP_MAP: Record<string, Relationship> = {
  family: "family",
  "close friend": "close_friend",
  closefriend: "close_friend",
  close_friend: "close_friend",
  "best friend": "close_friend",
  friend: "casual_friend",
  "casual friend": "casual_friend",
  casual_friend: "casual_friend",
  colleague: "colleague",
  coworker: "colleague",
  "co-worker": "colleague",
  work: "colleague",
  boss: "boss",
  manager: "boss",
  superior: "boss",
};

function splitCSVLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if (c === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += c;
      }
    } else {
      if (c === ",") {
        out.push(cur);
        cur = "";
      } else if (c === '"') {
        inQuotes = true;
      } else {
        cur += c;
      }
    }
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

function parseDate(input: string): { month: number; day: number } | null {
  const s = input.trim();
  if (!s) return null;

  // ISO-like: YYYY-MM-DD or YYYY/MM/DD
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m) {
    const month = parseInt(m[2]!, 10);
    const day = parseInt(m[3]!, 10);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return { month, day };
  }

  // MM/DD or MM-DD or DD/MM heuristic — assume MM/DD for US-style; if first > 12 swap
  m = s.match(/^(\d{1,2})[-/](\d{1,2})(?:[-/](\d{2,4}))?$/);
  if (m) {
    let month = parseInt(m[1]!, 10);
    let day = parseInt(m[2]!, 10);
    if (month > 12 && day <= 12) {
      [month, day] = [day, month];
    }
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return { month, day };
  }

  // "April 5" or "5 April" or "April 5, 1990"
  const months = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
  ];
  const lower = s.toLowerCase().replace(/,/g, "");
  for (let i = 0; i < months.length; i++) {
    const name = months[i]!;
    const short = name.slice(0, 3);
    const re = new RegExp(`(?:^|\\s)(${name}|${short})(?:\\s+|$)`, "i");
    if (re.test(lower)) {
      const numMatch = lower.match(/\b(\d{1,2})\b/);
      if (numMatch) {
        const day = parseInt(numMatch[1]!, 10);
        if (day >= 1 && day <= 31) return { month: i + 1, day };
      }
    }
  }

  return null;
}

function normalizeRelationship(input: string): Relationship | null {
  const key = input.trim().toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ");
  return RELATIONSHIP_MAP[key] ?? RELATIONSHIP_MAP[key.replace(/\s/g, "")] ?? null;
}

export function parseCSV(text: string): CSVParseResult {
  const result: CSVParseResult = { rows: [], errors: [] };
  const lines = text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length === 0) return result;

  let startIdx = 0;
  const header = splitCSVLine(lines[0]!).map((c) => c.toLowerCase());
  const looksLikeHeader = header.some((h) =>
    /name|date|birth|relationship|category/.test(h),
  );

  let nameIdx = 0;
  let dateIdx = 1;
  let relIdx = 2;

  if (looksLikeHeader) {
    startIdx = 1;
    const findIdx = (...keys: string[]) =>
      header.findIndex((h) => keys.some((k) => h.includes(k)));
    const ni = findIdx("name");
    const di = findIdx("date", "birth", "dob");
    const ri = findIdx("relationship", "category", "relation");
    if (ni >= 0) nameIdx = ni;
    if (di >= 0) dateIdx = di;
    if (ri >= 0) relIdx = ri;
  }

  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i]!;
    const cols = splitCSVLine(line);
    const name = (cols[nameIdx] ?? "").trim();
    const dateStr = (cols[dateIdx] ?? "").trim();
    const relStr = (cols[relIdx] ?? "").trim();

    if (!name) {
      result.errors.push({ line: i + 1, reason: "Missing name" });
      continue;
    }
    const date = parseDate(dateStr);
    if (!date) {
      result.errors.push({
        line: i + 1,
        reason: `Invalid date "${dateStr}" for ${name}`,
      });
      continue;
    }
    const relationship = normalizeRelationship(relStr) ?? "casual_friend";

    result.rows.push({
      name,
      month: date.month,
      day: date.day,
      relationship,
    });
  }

  return result;
}
