// ============================================================
// models/events.ts
// Конкретні типи подій та discriminated union AppEvent
// ============================================================

import { BaseEvent } from "./base";

// ──────────────────────────────────────────────
// MeetingEvent
// ──────────────────────────────────────────────

/**
 * Статус учасника зустрічі
 */
export type AttendeeStatus = "accepted" | "declined" | "tentative" | "pending";

/**
 * Учасник зустрічі з інформацією про підтвердження
 */
export interface Attendee {
  readonly name: string;
  readonly email: string;
  status: AttendeeStatus;
}

/**
 * Подія-зустріч.
 * Дискримінант: `type === "meeting"`
 */
export interface MeetingEvent extends BaseEvent {
  readonly type: "meeting";
  attendees: readonly Attendee[];
  location: string;
  isOnline: boolean;
  meetingUrl?: string;
  agenda?: string;
  recordingUrl?: string;
}

// ──────────────────────────────────────────────
// TaskEvent
// ──────────────────────────────────────────────

/**
 * Статус завдання
 */
export type TaskStatus = "todo" | "in-progress" | "review" | "done" | "cancelled";

/**
 * Підзавдання всередині TaskEvent
 */
export interface Subtask {
  readonly id: string;
  title: string;
  completed: boolean;
}

/**
 * Подія-завдання.
 * Дискримінант: `type === "task"`
 */
export interface TaskEvent extends BaseEvent {
  readonly type: "task";
  assignee: string;
  dueDate: Date;
  status: TaskStatus;
  estimatedHours?: number;
  actualHours?: number;
  subtasks: readonly Subtask[];
  blockedBy?: readonly string[]; // IDs інших TaskEvent
}

// ──────────────────────────────────────────────
// ReminderEvent
// ──────────────────────────────────────────────

/**
 * Канал відправки нагадування
 */
export type NotificationChannel = "email" | "sms" | "push" | "slack";

/**
 * Інтервал повтору нагадування
 */
export type RepeatInterval = "daily" | "weekly" | "monthly" | "none";

/**
 * Подія-нагадування.
 * Дискримінант: `type === "reminder"`
 */
export interface ReminderEvent extends BaseEvent {
  readonly type: "reminder";
  reminderTime: Date;
  repeatInterval: RepeatInterval;
  notificationChannels: readonly NotificationChannel[];
  snoozeMinutes?: number;
  linkedEventId?: string; // прив'язка до іншої події
  isAcknowledged: boolean;
}

// ──────────────────────────────────────────────
// AppEvent — discriminated union
// ──────────────────────────────────────────────

/**
 * Об'єднання всіх типів подій через discriminated union.
 * TypeScript розрізняє варіанти за полем `type`.
 */
export type AppEvent = MeetingEvent | TaskEvent | ReminderEvent;
