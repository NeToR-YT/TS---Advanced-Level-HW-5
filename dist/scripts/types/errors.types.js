export class TaskNotFoundError extends Error {
    constructor(id) {
        super(`Task with id "${id}" not found`);
        this.name = "TaskNotFoundError";
    }
}
