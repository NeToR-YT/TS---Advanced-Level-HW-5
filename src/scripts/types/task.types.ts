export enum TaskStatus {
  Todo = "Todo",
  InProgress = "InProgress",
  Done = "Done",
  Cancelled = "Cancelled",
}

export enum TaskPriority {
  Low = "Low",
  Medium = "Medium",
  High = "High",
  Critical = "Critical",
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: Date;
  completedAt?: Date;
}

/** Fields required from caller when creating a task. Auto-generated fields excluded. */
export type CreateTaskDTO = Omit<Task, "id" | "createdAt" | "completedAt">;

/** Only mutable, user-facing fields; all optional for partial updates. */
export type UpdateTaskDTO = Partial<
  Pick<Task, "title" | "description" | "status" | "priority">
>;
