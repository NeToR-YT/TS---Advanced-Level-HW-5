import { TaskManager } from "@/services";
import { TaskStatus } from "@/types";
import { seedTasks, runDemo } from "@/demo";
import { renderTaskList } from "@/ui";
import { initForm } from "@/ui";
import { useFilters } from "@/hooks";
import type { FilterState } from "@/hooks";
import type { Task } from "@/types";

const manager = new TaskManager();
seedTasks(manager);

const listContainer = document.getElementById("task-list");
const cancelBtn = document.getElementById("form-cancel");

// ── Stats ─────────────────────────────────────────────────────────────────
function updateStats(tasks: Task[]): void {
  const setValue = (id: string, value: number) => {
    const el = document.getElementById(id);
    if (el !== null) el.textContent = String(value);
  };

  setValue("stat-total-value", tasks.length);
  setValue("stat-todo-value",       tasks.filter((t) => t.status === TaskStatus.Todo).length);
  setValue("stat-inprogress-value", tasks.filter((t) => t.status === TaskStatus.InProgress).length);
  setValue("stat-done-value",       tasks.filter((t) => t.status === TaskStatus.Done).length);
}

// ── Filtering ─────────────────────────────────────────────────────────────
function getFilteredTasks(state: FilterState): Task[] {
  const all = manager.getAll();

  const byStatus =
    state.status === "all" ? all : all.filter((t) => t.status === state.status);

  return state.priority === "all"
    ? byStatus
    : byStatus.filter((t) => t.priority === state.priority);
}

let activeFilters: FilterState = { status: "all", priority: "all" };

// ── Refresh ───────────────────────────────────────────────────────────────
function refresh(): void {
  const filtered = getFilteredTasks(activeFilters);
  if (listContainer !== null) renderTaskList(filtered, listContainer);
  updateStats(manager.getAll());
}

// ── Wiring ────────────────────────────────────────────────────────────────
useFilters((state) => {
  activeFilters = state;
  refresh();
});

initForm(manager, refresh);

// Show cancel button only while in edit mode (toggled by formHandler via DOM)
if (cancelBtn !== null) {
  cancelBtn.style.display = "none";
  // formHandler calls its own cancel — we observe heading text to sync display
  const heading = document.getElementById("form-heading");
  if (heading !== null) {
    new MutationObserver(() => {
      cancelBtn.style.display =
        heading.textContent === "Edit Task" ? "inline-flex" : "none";
    }).observe(heading, { childList: true });
  }
}

refresh();
runDemo(manager);

