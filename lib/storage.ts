import type { Issue } from "./types";

const STORAGE_KEY = "bugboard.issues";

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

const SEED_ISSUES: Issue[] = [
  {
    id: "seed-1",
    title: "Login page crashes on Safari 16",
    description:
      "Users on Safari 16 report a blank screen after submitting credentials. Console shows an unhandled promise rejection in the auth callback.",
    priority: "critical",
    status: "open",
    assignee: "Ava Chen",
    createdAt: daysAgo(1),
  },
  {
    id: "seed-2",
    title: "Dashboard charts render with stale data",
    description:
      "The revenue chart shows last week's numbers until a hard refresh. Looks like the cache key is missing the date range.",
    priority: "high",
    status: "in_progress",
    assignee: "Marcus Lee",
    createdAt: daysAgo(2),
  },
  {
    id: "seed-3",
    title: "Export to CSV drops unicode characters",
    description:
      "Customer names with accented characters appear as question marks in exported CSV files. Encoding should be UTF-8 with BOM.",
    priority: "medium",
    status: "open",
    assignee: "Priya Patel",
    createdAt: daysAgo(4),
  },
  {
    id: "seed-4",
    title: "Settings page has misaligned toggle labels",
    description:
      "On viewports under 400px the toggle labels wrap awkwardly and overlap the switch control.",
    priority: "low",
    status: "open",
    assignee: "Diego Ramos",
    createdAt: daysAgo(6),
  },
  {
    id: "seed-5",
    title: "Webhook retries flood the audit log",
    description:
      "Failed webhooks retry every second instead of using exponential backoff, generating thousands of audit entries per hour.",
    priority: "high",
    status: "resolved",
    assignee: "Ava Chen",
    createdAt: daysAgo(9),
  },
  {
    id: "seed-6",
    title: "Typo in onboarding email subject line",
    description:
      "The welcome email subject reads \"Welcom to the team\". Marketing wants this fixed before the next campaign.",
    priority: "low",
    status: "resolved",
    assignee: "Sofia Novak",
    createdAt: daysAgo(12),
  },
];

export function loadIssues(): Issue[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Issue[];
  } catch {
    // fall through to seeding
  }
  saveIssues(SEED_ISSUES);
  return SEED_ISSUES;
}

export function saveIssues(issues: Issue[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(issues));
  } catch {
    // storage unavailable; app keeps working in-memory
  }
}
