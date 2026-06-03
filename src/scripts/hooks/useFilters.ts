import { TaskStatus, TaskPriority } from "@/types";
import type { FilterState } from "./types.js";

function getSelectValue(id: string): string {
  const el = document.getElementById(id);
  return el instanceof HTMLSelectElement ? el.value : "all";
}

function bindSelectChange(id: string, handler: () => void): void {
  const el = document.getElementById(id);
  if (el instanceof HTMLSelectElement) {
    el.addEventListener("change", handler);
  }
}

function parseStatus(raw: string): TaskStatus | "all" {
  return (Object.values(TaskStatus) as string[]).includes(raw)
    ? (raw as TaskStatus)
    : "all";
}

function parsePriority(raw: string): TaskPriority | "all" {
  return (Object.values(TaskPriority) as string[]).includes(raw)
    ? (raw as TaskPriority)
    : "all";
}

export function useFilters(onFilterChange: (state: FilterState) => void): {
  getActiveFilters: () => FilterState;
  resetFilters: () => void;
} {
  function getActiveFilters(): FilterState {
    return {
      status: parseStatus(getSelectValue("filter-status")),
      priority: parsePriority(getSelectValue("filter-priority")),
    };
  }

  function resetFilters(): void {
    const statusEl = document.getElementById("filter-status");
    const priorityEl = document.getElementById("filter-priority");
    if (statusEl instanceof HTMLSelectElement) statusEl.value = "all";
    if (priorityEl instanceof HTMLSelectElement) priorityEl.value = "all";
    onFilterChange(getActiveFilters());
  }

  function handleChange(): void {
    onFilterChange(getActiveFilters());
  }

  bindSelectChange("filter-status", handleChange);
  bindSelectChange("filter-priority", handleChange);

  return { getActiveFilters, resetFilters };
}
