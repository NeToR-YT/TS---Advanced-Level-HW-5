export function useFormState() {
    let isEditing = false;
    let editingTaskId = null;
    function getMode() {
        return isEditing ? "edit" : "create";
    }
    function getEditingId() {
        return editingTaskId;
    }
    function setEditMode(id) {
        isEditing = true;
        editingTaskId = id;
    }
    function setCreateMode() {
        isEditing = false;
        editingTaskId = null;
    }
    return { getMode, getEditingId, setEditMode, setCreateMode };
}
