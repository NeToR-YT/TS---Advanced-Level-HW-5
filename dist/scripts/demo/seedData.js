import { TaskStatus, TaskPriority } from "@/types";
import { TaskManager } from "@/services";
import { getById, isTask } from "@/utils";
import { TaskNotFoundError } from "@/types";
/** Seed 8 tasks across all statuses and priorities for demo coverage. */
export function seedTasks(manager) {
    manager.add({
        title: "Design system architecture",
        description: "Plan the overall folder structure and module boundaries.",
        status: TaskStatus.Todo,
        priority: TaskPriority.High,
    });
    manager.add({
        title: "Write unit tests for utils",
        description: "Cover getById and isTask with edge cases.",
        status: TaskStatus.Todo,
        priority: TaskPriority.Low,
    });
    manager.add({
        title: "Implement TaskManager service",
        description: "CRUD methods with typed errors and encapsulated state.",
        status: TaskStatus.InProgress,
        priority: TaskPriority.Critical,
    });
    manager.add({
        title: "Build filter UI",
        description: "Status and priority dropdowns wired to useFilters hook.",
        status: TaskStatus.InProgress,
        priority: TaskPriority.Medium,
    });
    manager.add({
        title: "Create task card component",
        description: "Glassmorphism card with status badge and action buttons.",
        status: TaskStatus.Done,
        priority: TaskPriority.High,
    });
    manager.add({
        title: "Set up tsconfig paths",
        description: "Configure @/* aliases and moduleResolution bundler.",
        status: TaskStatus.Done,
        priority: TaskPriority.Low,
    });
    manager.add({
        title: "Add keyboard shortcuts",
        description: "Ctrl+N for new task, Escape to cancel editing.",
        status: TaskStatus.Cancelled,
        priority: TaskPriority.Medium,
    });
    manager.add({
        title: "Deploy to GitHub Pages",
        description: "Build dist/, push to gh-pages branch, validate import map.",
        status: TaskStatus.Todo,
        priority: TaskPriority.Critical,
    });
}
/** Runs all required demo operations and logs results to the browser console. */
export function runDemo(manager) {
    console.group("📋 TaskManager Demo");
    // 1. Add
    console.group("1️⃣  add()");
    const newTask = manager.add({
        title: "Demo: new task",
        description: "Added during runDemo().",
        status: TaskStatus.Todo,
        priority: TaskPriority.Medium,
    });
    console.log("Added:", newTask);
    console.groupEnd();
    // 2. Update
    console.group("2️⃣  update()");
    const updated = manager.update(newTask.id, {
        status: TaskStatus.InProgress,
        priority: TaskPriority.High,
    });
    console.log("Updated:", updated);
    console.groupEnd();
    // 3. Remove
    console.group("3️⃣  remove()");
    manager.remove(newTask.id);
    console.log(`Removed task id=${newTask.id}. Total tasks: ${manager.getAll().length}`);
    console.groupEnd();
    // 4. filterByStatus
    console.group("4️⃣  filterByStatus(Todo)");
    const todos = manager.filterByStatus(TaskStatus.Todo);
    console.table(todos.map((t) => ({ id: t.id, title: t.title, status: t.status })));
    console.groupEnd();
    // 5. filterByPriority
    console.group("5️⃣  filterByPriority(High)");
    const highPriority = manager.filterByPriority(TaskPriority.High);
    console.table(highPriority.map((t) => ({ id: t.id, title: t.title, priority: t.priority })));
    console.groupEnd();
    // 6. isTask type guard
    console.group("6️⃣  isTask() type guard");
    const firstTask = manager.getAll()[0];
    console.log("isTask(firstTask):", isTask(firstTask));
    console.log("isTask({}):", isTask({}));
    console.log("isTask(null):", isTask(null));
    console.groupEnd();
    // 7. getById generic
    console.group("7️⃣  getById<Task>()");
    const allTasks = manager.getAll();
    const target = allTasks[0];
    if (target !== undefined) {
        const found = getById(allTasks, target.id);
        console.log("Found by id:", found);
    }
    console.groupEnd();
    // 8. TaskNotFoundError
    console.group("8️⃣  TaskNotFoundError");
    try {
        manager.update("non-existent-id", { title: "ghost" });
    }
    catch (err) {
        if (err instanceof TaskNotFoundError) {
            console.error(`Caught TaskNotFoundError: ${err.message}`);
        }
    }
    try {
        manager.remove("non-existent-id");
    }
    catch (err) {
        if (err instanceof TaskNotFoundError) {
            console.error(`Caught TaskNotFoundError: ${err.message}`);
        }
    }
    console.groupEnd();
    console.groupEnd();
}
