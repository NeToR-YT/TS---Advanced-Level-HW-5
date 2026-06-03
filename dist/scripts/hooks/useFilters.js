import { TaskStatus, TaskPriority } from "@/types";
function getSelectValue(id) {
    const el = document.getElementById(id);
    return el instanceof HTMLSelectElement ? el.value : "all";
}
function bindSelectChange(id, handler) {
    const el = document.getElementById(id);
    if (el instanceof HTMLSelectElement) {
        el.addEventListener("change", handler);
    }
}
function parseStatus(raw) {
    return Object.values(TaskStatus).includes(raw)
        ? raw
        : "all";
}
function parsePriority(raw) {
    return Object.values(TaskPriority).includes(raw)
        ? raw
        : "all";
}
export function useFilters(onFilterChange) {
    function getActiveFilters() {
        return {
            status: parseStatus(getSelectValue("filter-status")),
            priority: parsePriority(getSelectValue("filter-priority")),
        };
    }
    function resetFilters() {
        const statusEl = document.getElementById("filter-status");
        const priorityEl = document.getElementById("filter-priority");
        if (statusEl instanceof HTMLSelectElement)
            statusEl.value = "all";
        if (priorityEl instanceof HTMLSelectElement)
            priorityEl.value = "all";
        onFilterChange(getActiveFilters());
    }
    function handleChange() {
        onFilterChange(getActiveFilters());
    }
    bindSelectChange("filter-status", handleChange);
    bindSelectChange("filter-priority", handleChange);
    return { getActiveFilters, resetFilters };
}
