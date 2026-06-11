"use client";

import {
  type Issue,
  PRIORITY_BADGE,
  PRIORITY_LABELS,
  STATUS_BADGE,
  STATUS_LABELS,
} from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function IssueCard({
  issue,
  onResolve,
}: {
  issue: Issue;
  onResolve: (id: string) => void;
}) {
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`text-base font-semibold ${
                issue.status === "resolved"
                  ? "text-slate-400 line-through"
                  : "text-slate-900"
              }`}
            >
              {issue.title}
            </h3>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${PRIORITY_BADGE[issue.priority]}`}
            >
              {PRIORITY_LABELS[issue.priority]}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[issue.status]}`}
            >
              {STATUS_LABELS[issue.status]}
            </span>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            {issue.description}
          </p>
          <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
                {issue.assignee
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
              {issue.assignee}
            </span>
            <span>{dateFormatter.format(new Date(issue.createdAt))}</span>
          </div>
        </div>
        {issue.status !== "resolved" && (
          <button
            type="button"
            onClick={() => onResolve(issue.id)}
            className="shrink-0 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
          >
            Mark resolved
          </button>
        )}
      </div>
    </li>
  );
}
