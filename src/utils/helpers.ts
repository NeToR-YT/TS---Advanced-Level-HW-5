// ============================================================
// utils/helpers.ts
// Generic утиліти: пошук, генерація ID, форматування
// ============================================================

import { AppEvent } from "../models/events";
import { EventSummary } from "../models/utility-types";

// ──────────────────────────────────────────────
// findById — generic пошук за ID
// ──────────────────────────────────────────────

/**
 * Generic функція для пошуку елемента за полем `id`.
 *
 * Constraint `T extends { id: string }` гарантує,
 * що переданий тип має рядкове поле `id`.
 *
 * @param collection - масив елементів
 * @param id - ID для пошуку
 * @returns знайдений елемент або `undefined`
 *
 * @example
 * const event = findById(events, "abc-123");
 * const subtask = findById(task.subtasks, "sub-1");
 */
export function findById<T extends { readonly id: string }>(
  collection: readonly T[],
  id: string
): T | undefined {
  return collection.find((item) => item.id === id);
}

// ──────────────────────────────────────────────
// generateId — унікальний ідентифікатор
// ──────────────────────────────────────────────

/**
 * Генерує псевдо-унікальний ідентифікатор у форматі UUID v4.
 * Використовує `crypto.randomUUID()` якщо доступний,
 * інакше fallback на Math.random().
 */
export function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback для старих середовищ Node.js
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// ──────────────────────────────────────────────
// toEventSummary — витяг короткого представлення
// ──────────────────────────────────────────────

/**
 * Перетворює будь-яку `AppEvent` на її короткий `EventSummary`.
 * Повертає лише ключові поля: id, title, type, priority, startDate.
 */
export function toEventSummary(event: AppEvent): EventSummary {
  return {
    id: event.id,
    title: event.title,
    type: event.type,
    priority: event.priority,
    startDate: event.startDate,
  };
}

// ──────────────────────────────────────────────
// sortByDate — сортування масиву подій за датою
// ──────────────────────────────────────────────

/**
 * Generic функція сортування масиву за полем-датою.
 * Constraint: `T` має мати поле `startDate: Date`.
 *
 * @param events - масив подій
 * @param direction - напрямок сортування ('asc' | 'desc')
 */
export function sortByDate<T extends { startDate: Date }>(
  events: readonly T[],
  direction: "asc" | "desc" = "asc"
): T[] {
  const multiplier = direction === "asc" ? 1 : -1;
  return [...events].sort(
    (a, b) => (a.startDate.getTime() - b.startDate.getTime()) * multiplier
  );
}

// ──────────────────────────────────────────────
// validateEventDates — перевірка діапазону дат
// ──────────────────────────────────────────────

/**
 * Перевіряє коректність діапазону дат для події.
 * Повертає масив рядків з помилками (порожній якщо все гаразд).
 */
export function validateEventDates(
  startDate: Date,
  endDate: Date
): string[] {
  const errors: string[] = [];
  if (isNaN(startDate.getTime())) {
    errors.push("startDate is not a valid date");
  }
  if (isNaN(endDate.getTime())) {
    errors.push("endDate is not a valid date");
  }
  if (errors.length === 0 && startDate >= endDate) {
    errors.push("startDate must be before endDate");
  }
  return errors;
}

// ──────────────────────────────────────────────
// formatDate — форматування дати для виводу
// ──────────────────────────────────────────────

/**
 * Форматує `Date` у читабельний рядок.
 */
export function formatDate(date: Date): string {
  return date.toLocaleString("uk-UA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
