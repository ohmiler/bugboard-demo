"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  type Issue,
  type Priority,
  type Status,
  PRIORITIES,
  PRIORITY_LABELS,
  STATUSES,
  STATUS_LABELS,
} from "@/lib/types";
import { loadIssues, saveIssues } from "@/lib/storage";
import { IssueCard } from "./IssueCard";
import { IssueFormModal } from "./IssueFormModal";
import { StatCard } from "./StatCard";
import { ToastStack, type ToastItem } from "./Toast";

type StatusFilter = Status | "all";
type PriorityFilter = Priority | "all";

export function Dashboard() {
  const [issues, setIssues] = useState<Issue[] | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    setIssues(loadIssues());
  }, []);

  function updateIssues(next: Issue[]) {
    setIssues(next);
    saveIssues(next);
  }

  function showToast(message: string) {
    const id = ++toastId.current;
    setToasts((current) => [...current, { id, message }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3000);
  }

  function handleCreate(issue: Issue) {
    updateIssues([issue, ...(issues ?? [])]);
    setModalOpen(false);
    showToast("Issue created");
  }

  function handleResolve(id: string) {
    updateIssues(
      (issues ?? []).map((issue) =>
        issue.id === id ? { ...issue, status: "resolved" as Status } : issue,
      ),
    );
    showToast("Issue marked as resolved");
  }

  const stats = useMemo(() => {
    const all = issues ?? [];
    return {
      open: all.filter((issue) => issue.status === "open").length,
      inProgress: all.filter((issue) => issue.status === "in_progress").length,
      resolved: all.filter((issue) => issue.status === "resolved").length,
      critical: all.filter((issue) => issue.priority === "critical").length,
    };
  }, [issues]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return (issues ?? [])
      .filter((issue) => {
        if (statusFilter !== "all" && issue.status !== statusFilter)
          return false;
        if (priorityFilter !== "all" && issue.priority !== priorityFilter)
          return false;
        if (!query) return true;
        return [issue.title, issue.description, issue.assignee].some((field) =>
          field.toLowerCase().includes(query),
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [issues, search, statusFilter, priorityFilter]);

  function toggleStatusCard(status: Status) {
    setStatusFilter((current) => (current === status ? "all" : status));
  }

  const hasActiveFilters =
    search.trim() !== "" || statusFilter !== "all" || priorityFilter !== "all";

  if (issues === null) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>
        <div className="mt-8 space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl bg-slate-200"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">
              B
            </span>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900">
              BugBoard
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            + New Issue
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <section
          aria-label="Issue summary"
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          <StatCard
            label="Open"
            value={stats.open}
            accent="bg-emerald-500"
            active={statusFilter === "open"}
            onClick={() => toggleStatusCard("open")}
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            accent="bg-indigo-500"
            active={statusFilter === "in_progress"}
            onClick={() => toggleStatusCard("in_progress")}
          />
          <StatCard
            label="Resolved"
            value={stats.resolved}
            accent="bg-slate-400"
            active={statusFilter === "resolved"}
            onClick={() => toggleStatusCard("resolved")}
          />
          <StatCard
            label="Critical"
            value={stats.critical}
            accent="bg-red-500"
            active={priorityFilter === "critical"}
            onClick={() =>
              setPriorityFilter((current) =>
                current === "critical" ? "all" : "critical",
              )
            }
          />
        </section>

        <section aria-label="Issues" className="mt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <svg
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                  clipRule="evenodd"
                />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search issues by title, description, or assignee…"
                aria-label="Search issues"
                className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as StatusFilter)
              }
              aria-label="Filter by status"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All statuses</option>
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {STATUS_LABELS[value]}
                </option>
              ))}
            </select>
            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value as PriorityFilter)
              }
              aria-label="Filter by priority"
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            >
              <option value="all">All priorities</option>
              {PRIORITIES.map((value) => (
                <option key={value} value={value}>
                  {PRIORITY_LABELS[value]}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="text-sm font-medium text-slate-900">
                {hasActiveFilters ? "No matching issues" : "No issues yet"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {hasActiveFilters
                  ? "Try adjusting your search or filters."
                  : "Create your first issue to get started."}
              </p>
              {hasActiveFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                    setPriorityFilter("all");
                  }}
                  className="mt-4 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  Clear filters
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
                >
                  + New Issue
                </button>
              )}
            </div>
          ) : (
            <ul className="mt-6 space-y-4">
              {filtered.map((issue) => (
                <IssueCard
                  key={issue.id}
                  issue={issue}
                  onResolve={handleResolve}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      {modalOpen && (
        <IssueFormModal
          onClose={() => setModalOpen(false)}
          onCreate={handleCreate}
        />
      )}
      <ToastStack toasts={toasts} />
    </div>
  );
}
