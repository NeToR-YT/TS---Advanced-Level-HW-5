// ============================================================
// services/EventManager.ts
// Generic клас для керування колекцією подій
// ============================================================

import { EventType } from "../models/base";
import { AppEvent } from "../models/events";
import {
  CreateEvent,
  UpdateEvent,
  EventMap,
  EventTypeToModel,
} from "../models/utility-types";
import { generateId, findById, validateEventDates } from "../utils/helpers";

// ──────────────────────────────────────────────
// Custom Error classes
// ──────────────────────────────────────────────

/**
 * Помилка: подія з вказаним ID не знайдена.
 */
export class EventNotFoundError extends Error {
  constructor(public readonly eventId: string) {
    super(`Event with id "${eventId}" not found`);
    this.name = "EventNotFoundError";
  }
}

/**
 * Помилка: передані дані події невалідні.
 */
export class EventValidationError extends Error {
  constructor(
    public readonly field: string,
    message: string
  ) {
    super(`Validation failed for "${field}": ${message}`);
    this.name = "EventValidationError";
  }
}

/**
 * Помилка: спроба додати подію з ID, що вже існує.
 */
export class DuplicateEventError extends Error {
  constructor(public readonly eventId: string) {
    super(`Event with id "${eventId}" already exists`);
    this.name = "DuplicateEventError";
  }
}

// ──────────────────────────────────────────────
// EventManager
// ──────────────────────────────────────────────

/**
 * Менеджер подій.
 *
 * Підтримує додавання, видалення, оновлення та пошук подій
 * з повною типізацією через generics та discriminated union.
 *
 * Внутрішнє сховище є приватним та захищене від зовнішніх мутацій.
 */
export class EventManager {
  /**
   * Приватне внутрішнє сховище подій.
   * Зовні доступне лише через методи.
   */
  private readonly events: AppEvent[] = [];

  // ── CRUD ──────────────────────────────────────

  /**
   * Додає нову подію до менеджера.
   *
   * @param data - дані події без службових полів (`id`, `createdAt`)
   * @returns збережена подія з згенерованим `id` та `createdAt`
   * @throws {EventValidationError} якщо дані невалідні
   * @throws {DuplicateEventError} якщо подія з таким ID вже існує
   *
   * Generic T extends AppEvent дозволяє TypeScript знати конкретний тип
   * повернутого значення — не просто `AppEvent`, а саме `T`.
   */
  addEvent<T extends AppEvent>(data: CreateEvent<T>): T {
    // Валідація заголовку
    if (!data.title || data.title.trim() === "") {
      throw new EventValidationError("title", "Title must not be empty");
    }

    // Валідація дат
    const dateErrors = validateEventDates(data.startDate, data.endDate);
    if (dateErrors.length > 0) {
      throw new EventValidationError("date", dateErrors.join("; "));
    }

    const newEvent: T = {
      ...data,
      id: generateId(),
      createdAt: new Date(),
    } as T;

    // Перевірка на дублікат (теоретично неможливо з generateId, але для демонстрації)
    const existing = findById(this.events, newEvent.id);
    if (existing !== undefined) {
      throw new DuplicateEventError(newEvent.id);
    }

    this.events.push(newEvent);
    return newEvent;
  }

  /**
   * Видаляє подію за ID.
   *
   * @param id - ID події для видалення
   * @throws {EventNotFoundError} якщо подія не знайдена
   */
  removeEvent(id: string): void {
    const index = this.events.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new EventNotFoundError(id);
    }
    this.events.splice(index, 1);
  }

  /**
   * Оновлює існуючу подію частковими даними.
   *
   * @param id - ID події для оновлення
   * @param data - часткові дані для оновлення (через `UpdateEvent<T>` = `Partial<Omit<...>>`)
   * @returns оновлена подія
   * @throws {EventNotFoundError} якщо подія не знайдена
   * @throws {EventValidationError} якщо нові дані невалідні
   */
  updateEvent<T extends AppEvent>(id: string, data: UpdateEvent<T>): T {
    const index = this.events.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new EventNotFoundError(id);
    }

    const existingEvent = this.events[index] as T;

    // Валідація нових дат (якщо передані)
    const newStart = (data as Partial<AppEvent>).startDate ?? existingEvent.startDate;
    const newEnd = (data as Partial<AppEvent>).endDate ?? existingEvent.endDate;
    const dateErrors = validateEventDates(newStart, newEnd);
    if (dateErrors.length > 0) {
      throw new EventValidationError("date", dateErrors.join("; "));
    }

    // Валідація заголовку (якщо переданий)
    const newTitle = (data as Partial<AppEvent>).title;
    if (newTitle !== undefined && newTitle.trim() === "") {
      throw new EventValidationError("title", "Title must not be empty");
    }

    const updatedEvent: T = { ...existingEvent, ...data };
    this.events[index] = updatedEvent;
    return updatedEvent;
  }

  // ── Queries ───────────────────────────────────

  /**
   * Повертає незмінну копію всіх подій.
   * `readonly AppEvent[]` запобігає зовнішнім мутаціям.
   */
  getAllEvents(): readonly AppEvent[] {
    return [...this.events];
  }

  /**
   * Generic метод: повертає всі події вказаного типу.
   *
   * Використовує conditional type `EventTypeToModel<K>` для точного
   * визначення типу повернутого масиву за рядком-ключем.
   *
   * @example
   * const meetings = manager.getEventsByType("meeting"); // MeetingEvent[]
   * const tasks = manager.getEventsByType("task");       // TaskEvent[]
   */
  getEventsByType<K extends EventType>(type: K): EventTypeToModel<K>[] {
    return this.events.filter((e) => e.type === type) as EventTypeToModel<K>[];
  }

  /**
   * Фільтрує події за довільною умовою.
   *
   * Підтримує type guard predicate — якщо передати type guard,
   * повернутий масив буде правильно звужений до конкретного підтипу.
   *
   * @example
   * const online = manager.filterEvents(isMeetingEvent);
   * // online: MeetingEvent[]
   */
  filterEvents<T extends AppEvent>(
    predicate: (event: AppEvent) => event is T
  ): T[];
  filterEvents(predicate: (event: AppEvent) => boolean): AppEvent[];
  filterEvents<T extends AppEvent>(
    predicate: ((event: AppEvent) => event is T) | ((event: AppEvent) => boolean)
  ): T[] | AppEvent[] {
    return this.events.filter(predicate) as T[];
  }

  /**
   * Повертає подію за ID або `undefined` якщо не знайдена.
   * Використовує generic `findById` з helpers.ts.
   */
  findById(id: string): AppEvent | undefined {
    return findById(this.events, id);
  }

  /**
   * Повертає типізований словник подій, згрупованих за типом.
   * Тип `EventMap = Record<EventType, AppEvent[]>`.
   */
  getGroupedEvents(): EventMap {
    const map: EventMap = {
      meeting: [],
      task: [],
      reminder: [],
    };
    for (const event of this.events) {
      map[event.type].push(event);
    }
    return map;
  }

  /**
   * Повертає кількість подій.
   */
  get count(): number {
    return this.events.length;
  }

  /**
   * Перевіряє чи існує подія з вказаним ID.
   */
  exists(id: string): boolean {
    return this.events.some((e) => e.id === id);
  }
}
