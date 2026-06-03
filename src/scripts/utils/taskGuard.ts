import { TaskStatus, TaskPriority } from "@/types";
import type { Task } from "@/types";

const statusValues = new Set<string>(Object.values(TaskStatus));
const priorityValues = new Set<string>(Object.values(TaskPriority));

/** Type guard: narrows an unknown value to `Task`. */
export function isTask(value: unknown): value is Task {
  if (typeof value !== "object" || value === null) return false;

  const candidate = value as Record<string, unknown>;

  const hasValidId = typeof candidate["id"] === "string";
  const hasValidTitle = typeof candidate["title"] === "string";
  const hasValidDescription = typeof candidate["description"] === "string";
  const hasValidStatus =
    typeof candidate["status"] === "string" &&
    statusValues.has(candidate["status"]);
  const hasValidPriority =
    typeof candidate["priority"] === "string" &&
    priorityValues.has(candidate["priority"]);
  const hasValidCreatedAt = candidate["createdAt"] instanceof Date;

  const completedAt = candidate["completedAt"];
  const hasValidCompletedAt =
    completedAt === undefined || completedAt instanceof Date;

  return (
    hasValidId &&
    hasValidTitle &&
    hasValidDescription &&
    hasValidStatus &&
    hasValidPriority &&
    hasValidCreatedAt &&
    hasValidCompletedAt
  );
}
