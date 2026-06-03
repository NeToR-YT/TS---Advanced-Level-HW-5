// ============================================================
// models/base.ts
// Базова модель події та спільні перелічення
// ============================================================

/**
 * Пріоритет події
 */
export enum Priority {
  Low = "low",
  Medium = "medium",
  High = "high",
  Critical = "critical",
}

/**
 * Тип-дискримінант для discriminated union
 */
export type EventType = "meeting" | "task" | "reminder";

/**
 * Базова модель події.
 * Службові поля `id` та `createdAt` є readonly —
 * вони генеруються автоматично і не можуть бути змінені ззовні.
 */
export interface BaseEvent {
  readonly id: string;
  readonly createdAt: Date;
  readonly type: EventType;
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  priority: Priority;
  tags: readonly string[];
}
