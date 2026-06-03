import { TaskStatus, TaskPriority } from "@/types";
import { useFormState } from "@/hooks";
function getInputValue(id) {
    const el = document.getElementById(id);
    return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement
        ? el.value.trim()
        : "";
}
function setInputValue(id, value) {
    const el = document.getElementById(id);
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        el.value = value;
    }
}
function getSelectValue(id) {
    const el = document.getElementById(id);
    return el instanceof HTMLSelectElement ? el.value : "";
}
function setSelectValue(id, value) {
    const el = document.getElementById(id);
    if (el instanceof HTMLSelectElement)
        el.value = value;
}
function clearForm() {
    setInputValue("task-title", "");
    setInputValue("task-description", "");
    setSelectValue("task-status", TaskStatus.Todo);
    setSelectValue("task-priority", TaskPriority.Medium);
}
function updateFormHeading(mode) {
    const heading = document.getElementById("form-heading");
    if (heading !== null) {
        heading.textContent = mode === "edit" ? "Edit Task" : "Add New Task";
    }
    const submitBtn = document.getElementById("form-submit");
    if (submitBtn !== null) {
        submitBtn.textContent = mode === "edit" ? "Save Changes" : "Add Task";
    }
}
/** Wires the task form to manager operations and calls `onUpdate` after each mutation. */
export function initForm(manager, onUpdate) {
    const formState = useFormState();
    const form = document.getElementById("task-form");
    const cancelBtn = document.getElementById("form-cancel");
    const listContainer = document.getElementById("task-list");
    function handleSubmit(e) {
        e.preventDefault();
        const title = getInputValue("task-title");
        const description = getInputValue("task-description");
        const rawStatus = getSelectValue("task-status");
        const rawPriority = getSelectValue("task-priority");
        const status = Object.values(TaskStatus).includes(rawStatus)
            ? rawStatus
            : TaskStatus.Todo;
        const priority = Object.values(TaskPriority).includes(rawPriority)
            ? rawPriority
            : TaskPriority.Medium;
        if (title === "")
            return;
        if (formState.getMode() === "edit") {
            const editingId = formState.getEditingId();
            if (editingId !== null) {
                manager.update(editingId, { title, description, status, priority });
                formState.setCreateMode();
            }
        }
        else {
            manager.add({ title, description, status, priority });
        }
        clearForm();
        updateFormHeading("create");
        onUpdate();
    }
    function handleEdit(taskId) {
        const task = manager.getAll().find((t) => t.id === taskId);
        if (task === undefined)
            return;
        setInputValue("task-title", task.title);
        setInputValue("task-description", task.description);
        setSelectValue("task-status", task.status);
        setSelectValue("task-priority", task.priority);
        formState.setEditMode(taskId);
        updateFormHeading("edit");
        form?.scrollIntoView({ behavior: "smooth" });
    }
    function handleDelete(taskId) {
        manager.remove(taskId);
        onUpdate();
    }
    function handleListClick(e) {
        const target = e.target;
        if (!(target instanceof HTMLElement))
            return;
        const action = target.dataset["action"];
        const taskId = target.dataset["taskId"];
        if (action === undefined || taskId === undefined)
            return;
        if (action === "edit")
            handleEdit(taskId);
        if (action === "delete")
            handleDelete(taskId);
    }
    function handleCancel() {
        formState.setCreateMode();
        clearForm();
        updateFormHeading("create");
    }
    form?.addEventListener("submit", handleSubmit);
    cancelBtn?.addEventListener("click", handleCancel);
    listContainer?.addEventListener("click", handleListClick);
}
