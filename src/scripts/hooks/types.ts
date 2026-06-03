import type { TaskStatus, TaskPriority } from "@/types";

export type FilterState = {
  status: TaskStatus | "all";
  priority: TaskPriority | "all";
};

export type FormMode = "create" | "edit";
