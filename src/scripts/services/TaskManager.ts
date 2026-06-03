import { TaskStatus } from "@/types";
import type { Task, CreateTaskDTO, UpdateTaskDTO } from "@/types";
import { TaskNotFoundError } from "@/types";
import { getById } from "@/utils";
import type { TaskStore } from "./types.js";

export class TaskManager {
  #tasks: TaskStore = [];

  /** Returns a shallow copy of all tasks. */
  getAll(): Task[] {
    return [...this.#tasks];
  }

  /** Creates a new task from the DTO and appends it to the store. */
  add(dto: CreateTaskDTO): Task {
    const now = new Date();
    const completedAt =
      dto.status === TaskStatus.Done ? now : undefined;

    const task: Task = {
      ...dto,
      id: crypto.randomUUID(),
      createdAt: now,
      ...(completedAt !== undefined ? { completedAt } : {}),
    };

    this.#tasks.push(task);
    return task;
  }

  /** Updates mutable fields of an existing task. Throws if not found. */
  update(id: string, dto: UpdateTaskDTO): Task {
    const existing = getById<Task>(this.#tasks, id);
    if (existing === undefined) throw new TaskNotFoundError(id);

    const becomesDone =
      dto.status === TaskStatus.Done &&
      existing.status !== TaskStatus.Done;

    const completedAt = becomesDone ? new Date() : existing.completedAt;

    const updated: Task = {
      ...existing,
      ...dto,
      ...(completedAt !== undefined ? { completedAt } : {}),
    };

    this.#tasks = this.#tasks.map((t) => (t.id === id ? updated : t));
    return updated;
  }

  /** Removes a task by id. Throws if not found. */
  remove(id: string): void {
    const existing = getById<Task>(this.#tasks, id);
    if (existing === undefined) throw new TaskNotFoundError(id);

    this.#tasks = this.#tasks.filter((t) => t.id !== id);
  }

  /** Returns all tasks with the given status. */
  filterByStatus(status: TaskStatus): Task[] {
    return this.#tasks.filter((t) => t.status === status);
  }

  /** Returns all tasks with the given priority. */
  filterByPriority(priority: import("@/types").TaskPriority): Task[] {
    return this.#tasks.filter((t) => t.priority === priority);
  }
}
