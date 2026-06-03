import { TaskStatus } from "@/types";
import { TaskNotFoundError } from "@/types";
import { getById } from "@/utils";
export class TaskManager {
    #tasks = [];
    /** Returns a shallow copy of all tasks. */
    getAll() {
        return [...this.#tasks];
    }
    /** Creates a new task from the DTO and appends it to the store. */
    add(dto) {
        const now = new Date();
        const completedAt = dto.status === TaskStatus.Done ? now : undefined;
        const task = {
            ...dto,
            id: crypto.randomUUID(),
            createdAt: now,
            ...(completedAt !== undefined ? { completedAt } : {}),
        };
        this.#tasks.push(task);
        return task;
    }
    /** Updates mutable fields of an existing task. Throws if not found. */
    update(id, dto) {
        const existing = getById(this.#tasks, id);
        if (existing === undefined)
            throw new TaskNotFoundError(id);
        const becomesDone = dto.status === TaskStatus.Done &&
            existing.status !== TaskStatus.Done;
        const completedAt = becomesDone ? new Date() : existing.completedAt;
        const updated = {
            ...existing,
            ...dto,
            ...(completedAt !== undefined ? { completedAt } : {}),
        };
        this.#tasks = this.#tasks.map((t) => (t.id === id ? updated : t));
        return updated;
    }
    /** Removes a task by id. Throws if not found. */
    remove(id) {
        const existing = getById(this.#tasks, id);
        if (existing === undefined)
            throw new TaskNotFoundError(id);
        this.#tasks = this.#tasks.filter((t) => t.id !== id);
    }
    /** Returns all tasks with the given status. */
    filterByStatus(status) {
        return this.#tasks.filter((t) => t.status === status);
    }
    /** Returns all tasks with the given priority. */
    filterByPriority(priority) {
        return this.#tasks.filter((t) => t.priority === priority);
    }
}
