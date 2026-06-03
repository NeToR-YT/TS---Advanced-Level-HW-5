import type { FormMode } from "./types.js";

export function useFormState(): {
  getMode: () => FormMode;
  getEditingId: () => string | null;
  setEditMode: (id: string) => void;
  setCreateMode: () => void;
} {
  let isEditing = false;
  let editingTaskId: string | null = null;

  function getMode(): FormMode {
    return isEditing ? "edit" : "create";
  }

  function getEditingId(): string | null {
    return editingTaskId;
  }

  function setEditMode(id: string): void {
    isEditing = true;
    editingTaskId = id;
  }

  function setCreateMode(): void {
    isEditing = false;
    editingTaskId = null;
  }

  return { getMode, getEditingId, setEditMode, setCreateMode };
}
