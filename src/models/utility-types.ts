// ============================================================
// models/utility-types.ts
// Утилітарні, mapped та conditional типи
// ============================================================

import { EventType } from "./base";
import { AppEvent, MeetingEvent, TaskEvent, ReminderEvent } from "./events";

// ──────────────────────────────────────────────
// CreateEvent<T> — тип для створення нової події
// ──────────────────────────────────────────────

/**
 * Тип вхідних даних для створення події.
 * Службові поля `id` та `createdAt` виключені — вони генеруються автоматично.
 *
 * Використовує `Omit` утиліти TypeScript.
 */
export type CreateEvent<T extends AppEvent> = Omit<T, "id" | "createdAt">;

// ──────────────────────────────────────────────
// UpdateEvent<T> — тип для часткового оновлення події
// ──────────────────────────────────────────────

/**
 * Тип для часткового оновлення події.
 * Поля `id`, `createdAt` та `type` захищені від зміни.
 * Всі інші поля є необов'язковими через `Partial`.
 *
 * Використовує `Omit` + `Partial` — composition utility types.
 */
export type UpdateEvent<T extends AppEvent> = Partial<Omit<T, "id" | "createdAt" | "type">>;

// ──────────────────────────────────────────────
// EventMap — типізований словник подій за типом
// ──────────────────────────────────────────────

/**
 * Словник всіх подій, згрупованих за типом.
 * Використовує `Record` для типізованого mapping.
 */
export type EventMap = Record<EventType, AppEvent[]>;

// ──────────────────────────────────────────────
// ExtractByType<E, K> — conditional type
// ──────────────────────────────────────────────

/**
 * Conditional type: витягує конкретний тип події з union за значенням `type`.
 *
 * @example
 * type OnlyMeeting = ExtractByType<AppEvent, "meeting">; // → MeetingEvent
 * type OnlyTask = ExtractByType<AppEvent, "task">;       // → TaskEvent
 */
export type ExtractByType<E extends AppEvent, K extends EventType> = E extends { type: K }
  ? E
  : never;

// ──────────────────────────────────────────────
// EventTypeToModel — conditional mapped type
// ──────────────────────────────────────────────

/**
 * Маппінг рядкового ключа типу до конкретної моделі події.
 * Демонструє conditional types у mapped-контексті.
 */
export type EventTypeToModel<K extends EventType> = K extends "meeting"
  ? MeetingEvent
  : K extends "task"
  ? TaskEvent
  : K extends "reminder"
  ? ReminderEvent
  : never;

// ──────────────────────────────────────────────
// ReadonlyEvent<T> — mapped type для immutable snapshot
// ──────────────────────────────────────────────

/**
 * Mapped type: повністю readonly-версія будь-якого типу події.
 * Корисна для читання даних без ризику мутацій.
 */
export type ReadonlyEvent<T extends AppEvent> = {
  readonly [K in keyof T]: T[K];
};

// ──────────────────────────────────────────────
// EventSummary — mapped type для короткого представлення
// ──────────────────────────────────────────────

/**
 * Короткий профіль події (лише ключові поля).
 * Демонструє ручний mapped type без утиліт.
 */
export type EventSummary = {
  readonly [K in "id" | "title" | "type" | "priority" | "startDate"]: AppEvent[K];
};

// ──────────────────────────────────────────────
// IsOnlineEvent<T> — conditional type predicat
// ──────────────────────────────────────────────

/**
 * Conditional type: повертає `true` якщо подія є MeetingEvent, інакше `false`.
 * Демонструє boolean-level conditional type.
 */
export type IsOnlineEvent<T extends AppEvent> = T extends MeetingEvent ? true : false;

// ──────────────────────────────────────────────
// EventValidationError — типізована помилка
// ──────────────────────────────────────────────

/**
 * Перелік причин валідаційних помилок.
 */
export type ValidationErrorReason =
  | "missing-title"
  | "invalid-date-range"
  | "missing-required-field"
  | "duplicate-id";

/**
 * Типізована помилка валідації події.
 */
export interface EventValidationError {
  readonly reason: ValidationErrorReason;
  readonly field?: string;
  readonly message: string;
}
