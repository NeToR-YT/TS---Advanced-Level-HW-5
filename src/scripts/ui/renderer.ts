import { TaskStatus, TaskPriority } from "@/types";
import type { Task } from "@/types";

const STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.Todo]: "To Do",
  [TaskStatus.InProgress]: "In Progress",
  [TaskStatus.Done]: "Done",
  [TaskStatus.Cancelled]: "Cancelled",
};

const PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.Low]: "Low",
  [TaskPriority.Medium]: "Medium",
  [TaskPriority.High]: "High",
  [TaskPriority.Critical]: "Critical",
};

function formatDate(date: Date): string {
  return date.toLocaleDateString("uk-UA", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Builds a single task card DOM element. */
export function renderTaskCard(task: Task): HTMLElement {
  const card = document.createElement("article");
  card.className = "task-card";
  card.dataset["taskId"] = task.id;
  card.dataset["status"] = task.status;
  card.dataset["priority"] = task.priority;

  const header = document.createElement("header");
  header.className = "task-card__header";

  const title = document.createElement("h3");
  title.className = "task-card__title";
  title.textContent = task.title;

  const badges = document.createElement("div");
  badges.className = "task-card__badges";

  const statusBadge = document.createElement("span");
  statusBadge.className = `badge badge--status badge--${task.status.toLowerCase()}`;
  statusBadge.textContent = STATUS_LABELS[task.status];

  const priorityBadge = document.createElement("span");
  priorityBadge.className = `badge badge--priority badge--${task.priority.toLowerCase()}`;
  priorityBadge.textContent = PRIORITY_LABELS[task.priority];

  badges.append(statusBadge, priorityBadge);
  header.append(title, badges);

  const description = document.createElement("p");
  description.className = "task-card__description";
  description.textContent = task.description;

  const meta = document.createElement("footer");
  meta.className = "task-card__meta";

  const createdSpan = document.createElement("span");
  createdSpan.className = "task-card__date";
  createdSpan.textContent = `Created: ${formatDate(task.createdAt)}`;

  meta.append(createdSpan);

  if (task.completedAt !== undefined) {
    const completedSpan = document.createElement("span");
    completedSpan.className = "task-card__date task-card__date--completed";
    completedSpan.textContent = `Completed: ${formatDate(task.completedAt)}`;
    meta.append(completedSpan);
  }

  const actions = document.createElement("div");
  actions.className = "task-card__actions";

  const editBtn = document.createElement("button");
  editBtn.className = "btn btn--secondary btn--sm";
  editBtn.dataset["action"] = "edit";
  editBtn.dataset["taskId"] = task.id;
  editBtn.textContent = "✏️ Edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "btn btn--danger btn--sm";
  deleteBtn.dataset["action"] = "delete";
  deleteBtn.dataset["taskId"] = task.id;
  deleteBtn.textContent = "🗑️ Delete";

  actions.append(editBtn, deleteBtn);
  card.append(header, description, meta, actions);

  return card;
}

/** Replaces the contents of `container` with rendered task cards. */
export function renderTaskList(tasks: Task[], container: HTMLElement): void {
  container.innerHTML = "";

  if (tasks.length === 0) {
    const empty = document.createElement("p");
    empty.className = "task-list__empty";
    empty.textContent = "No tasks match the current filters.";
    container.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  tasks.forEach((task) => fragment.appendChild(renderTaskCard(task)));
  container.appendChild(fragment);
}
