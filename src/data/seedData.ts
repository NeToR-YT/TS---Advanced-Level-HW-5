// src/data/seedData.ts
// Початкові тестові дані — 10 подій різних типів

import { Priority } from '../models/base';
import { AppEvent } from '../models/events';
import { EventManager } from '../services/EventManager';

export function seedEventManager(manager: EventManager): void {
  // MeetingEvent #1
  manager.addEvent<Extract<AppEvent, { type: 'meeting' }>>({
    type: 'meeting',
    title: 'Kick-off зустріч команди',
    description: 'Перша зустріч для обговорення плану проекту та розподілу ролей',
    startDate: new Date('2026-06-01T10:00:00'),
    endDate: new Date('2026-06-01T11:00:00'),
    priority: Priority.High,
    tags: ['kick-off', 'planning'],
    attendees: [
      { name: 'Олена Мельник', email: 'o.melnyk@example.com', status: 'accepted' },
      { name: 'Іван Коваль', email: 'i.koval@example.com', status: 'pending' },
      { name: 'Марія Шевченко', email: 'm.shevchenko@example.com', status: 'accepted' },
    ],
    location: 'Конференц-зал A',
    isOnline: false,
    agenda: '1. Привітання\n2. Огляд проекту\n3. Розподіл ролей',
  });

  // MeetingEvent #2
  manager.addEvent<Extract<AppEvent, { type: 'meeting' }>>({
    type: 'meeting',
    title: 'Щотижневий огляд прогресу',
    description: 'Регулярний stand-up call для відстеження стану задач',
    startDate: new Date('2026-06-03T09:00:00'),
    endDate: new Date('2026-06-03T09:30:00'),
    priority: Priority.Medium,
    tags: ['standup', 'weekly'],
    attendees: [
      { name: 'Олена Мельник', email: 'o.melnyk@example.com', status: 'accepted' },
      { name: 'Дмитро Бондар', email: 'd.bondar@example.com', status: 'tentative' },
    ],
    location: 'Online',
    isOnline: true,
    meetingUrl: 'https://meet.example.com/weekly-sync',
  });

  // MeetingEvent #3
  manager.addEvent<Extract<AppEvent, { type: 'meeting' }>>({
    type: 'meeting',
    title: 'Ретроспектива спринту',
    description: 'Обговорення результатів та покращення командних процесів',
    startDate: new Date('2026-06-15T15:00:00'),
    endDate: new Date('2026-06-15T16:30:00'),
    priority: Priority.Medium,
    tags: ['retrospective', 'sprint'],
    attendees: [
      { name: 'Вся команда', email: 'team@example.com', status: 'accepted' },
    ],
    location: 'Конференц-зал B',
    isOnline: false,
  });

  // TaskEvent #1
  manager.addEvent<Extract<AppEvent, { type: 'task' }>>({
    type: 'task',
    title: 'Розробити REST API для авторизації',
    description: 'Реалізувати endpoints для login, logout, refresh token з JWT',
    startDate: new Date('2026-06-01T08:00:00'),
    endDate: new Date('2026-06-07T18:00:00'),
    priority: Priority.Critical,
    tags: ['backend', 'auth', 'api'],
    assignee: 'Іван Коваль',
    dueDate: new Date('2026-06-07T18:00:00'),
    status: 'in-progress',
    estimatedHours: 16,
    subtasks: [
      { id: 'sub-1', title: 'POST /auth/login', completed: true },
      { id: 'sub-2', title: 'POST /auth/logout', completed: true },
      { id: 'sub-3', title: 'POST /auth/refresh', completed: false },
    ],
  });

  // TaskEvent #2
  manager.addEvent<Extract<AppEvent, { type: 'task' }>>({
    type: 'task',
    title: 'Налаштувати CI/CD pipeline',
    description: 'Конфігурація GitHub Actions для автоматичного тестування та деплою',
    startDate: new Date('2026-06-05T08:00:00'),
    endDate: new Date('2026-06-10T18:00:00'),
    priority: Priority.High,
    tags: ['devops', 'ci-cd'],
    assignee: 'Дмитро Бондар',
    dueDate: new Date('2026-06-10T18:00:00'),
    status: 'todo',
    estimatedHours: 8,
    subtasks: [
      { id: 'sub-4', title: 'Створити workflow файл', completed: false },
      { id: 'sub-5', title: 'Налаштувати secrets', completed: false },
    ],
  });

  // TaskEvent #3
  manager.addEvent<Extract<AppEvent, { type: 'task' }>>({
    type: 'task',
    title: 'Написати документацію API',
    description: 'Описати всі endpoints у Swagger/OpenAPI форматі з прикладами',
    startDate: new Date('2026-06-08T08:00:00'),
    endDate: new Date('2026-06-12T18:00:00'),
    priority: Priority.Low,
    tags: ['documentation', 'api'],
    assignee: 'Марія Шевченко',
    dueDate: new Date('2026-06-12T18:00:00'),
    status: 'todo',
    estimatedHours: 6,
    subtasks: [],
  });

  // TaskEvent #4
  manager.addEvent<Extract<AppEvent, { type: 'task' }>>({
    type: 'task',
    title: 'Code review PR #42',
    description: 'Перевірити pull request з реалізацією модуля пошуку',
    startDate: new Date('2026-06-02T14:00:00'),
    endDate: new Date('2026-06-02T16:00:00'),
    priority: Priority.High,
    tags: ['code-review'],
    assignee: 'Олена Мельник',
    dueDate: new Date('2026-06-02T16:00:00'),
    status: 'review',
    estimatedHours: 2,
    subtasks: [],
  });

  // ReminderEvent #1
  manager.addEvent<Extract<AppEvent, { type: 'reminder' }>>({
    type: 'reminder',
    title: 'Сплатити за хостинг',
    description: 'Щомісячна оплата хостингу продакшн сервера',
    startDate: new Date('2026-06-30T09:00:00'),
    endDate: new Date('2026-06-30T09:15:00'),
    priority: Priority.High,
    tags: ['finance', 'hosting'],
    reminderTime: new Date('2026-06-29T09:00:00'),
    repeatInterval: 'monthly',
    notificationChannels: ['email', 'push'],
    snoozeMinutes: 30,
    isAcknowledged: false,
  });

  // ReminderEvent #2
  manager.addEvent<Extract<AppEvent, { type: 'reminder' }>>({
    type: 'reminder',
    title: 'Щоденний standup',
    description: 'Нагадування про щоденний синхрон команди',
    startDate: new Date('2026-06-01T08:45:00'),
    endDate: new Date('2026-06-01T09:00:00'),
    priority: Priority.Medium,
    tags: ['standup', 'daily'],
    reminderTime: new Date('2026-06-01T08:45:00'),
    repeatInterval: 'daily',
    notificationChannels: ['push', 'slack'],
    isAcknowledged: false,
  });

  // ReminderEvent #3
  manager.addEvent<Extract<AppEvent, { type: 'reminder' }>>({
    type: 'reminder',
    title: 'Backup бази даних',
    description: 'Щотижневий бекап продакшн БД та перевірка цілісності',
    startDate: new Date('2026-06-07T23:00:00'),
    endDate: new Date('2026-06-07T23:30:00'),
    priority: Priority.Critical,
    tags: ['backup', 'database', 'maintenance'],
    reminderTime: new Date('2026-06-07T22:45:00'),
    repeatInterval: 'weekly',
    notificationChannels: ['email', 'sms', 'slack'],
    isAcknowledged: false,
  });
}
