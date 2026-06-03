// ============================================================
// guards/typeGuards.ts
// Type guard функції для звуження типу AppEvent
// ============================================================

import { AppEvent, MeetingEvent, TaskEvent, ReminderEvent } from "../models/events";

/**
 * Type guard: перевіряє чи є подія MeetingEvent.
 *
 * Звужує тип `AppEvent` до `MeetingEvent` через дискримінант `type`.
 *
 * @example
 * if (isMeetingEvent(event)) {
 *   console.log(event.attendees); // безпечно
 * }
 */
export function isMeetingEvent(event: AppEvent): event is MeetingEvent {
  return event.type === "meeting";
}

/**
 * Type guard: перевіряє чи є подія TaskEvent.
 *
 * Звужує тип `AppEvent` до `TaskEvent` через дискримінант `type`.
 *
 * @example
 * if (isTaskEvent(event)) {
 *   console.log(event.status); // безпечно
 * }
 */
export function isTaskEvent(event: AppEvent): event is TaskEvent {
  return event.type === "task";
}

/**
 * Type guard: перевіряє чи є подія ReminderEvent.
 *
 * Звужує тип `AppEvent` до `ReminderEvent` через дискримінант `type`.
 *
 * @example
 * if (isReminderEvent(event)) {
 *   console.log(event.reminderTime); // безпечно
 * }
 */
export function isReminderEvent(event: AppEvent): event is ReminderEvent {
  return event.type === "reminder";
}

/**
 * Generic type guard factory — перевіряє чи має об'єкт властивість `id`.
 * Корисний для роботи з колекціями будь-яких ідентифікованих сутностей.
 */
export function hasId<T extends object>(obj: T): obj is T & { id: string } {
  return "id" in obj && typeof (obj as Record<string, unknown>)["id"] === "string";
}
