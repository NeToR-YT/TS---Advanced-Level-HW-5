// src/main.ts — EventFlow Web App entry point
import './style.css';

import { Priority, EventType } from './models/base';
import { AppEvent, MeetingEvent, TaskEvent, ReminderEvent } from './models/events';
import { CreateEvent, UpdateEvent } from './models/utility-types';
import {
  EventManager,
  EventNotFoundError,
  EventValidationError,
} from './services/EventManager';
import { isMeetingEvent, isTaskEvent, isReminderEvent } from './guards/typeGuards';
import { sortByDate, formatDate } from './utils/helpers';
import { seedEventManager } from './data/seedData';

// ─────────────────────────────────────────────
// State
// ─────────────────────────────────────────────
const manager = new EventManager();
seedEventManager(manager);

type FilterType = EventType | 'all';
type FilterPriority = Priority | 'all';
type ModalMode = 'view' | 'edit' | 'create' | null;

interface AppState {
  filterType: FilterType;
  filterPriority: FilterPriority;
  searchQuery: string;
  modalMode: ModalMode;
  selectedEventId: string | null;
  createEventType: EventType;
  tags: string[];
}

const state: AppState = {
  filterType: 'all',
  filterPriority: 'all',
  searchQuery: '',
  modalMode: null,
  selectedEventId: null,
  createEventType: 'meeting',
  tags: [],
};

// ─────────────────────────────────────────────
// Toast
// ─────────────────────────────────────────────
interface Toast { id: number; message: string; type: 'success' | 'error' | 'info'; }
let toastCounter = 0;
const toasts: Toast[] = [];

function showToast(message: string, type: Toast['type'] = 'success'): void {
  const id = ++toastCounter;
  const toast: Toast = { id, message, type };
  toasts.push(toast);
  renderToasts();
  setTimeout(() => removeToast(id), 3500);
}

function removeToast(id: number): void {
  const el = document.querySelector(`.toast[data-id="${id}"]`);
  if (el) {
    el.classList.add('toast-out');
    setTimeout(() => {
      const idx = toasts.findIndex(t => t.id === id);
      if (idx !== -1) toasts.splice(idx, 1);
      renderToasts();
    }, 260);
  }
}

function toastIcon(type: Toast['type']): string {
  return { success: '✅', error: '❌', info: 'ℹ️' }[type];
}

function renderToasts(): void {
  const container = document.getElementById('toast-container');
  if (!container) return;
  container.innerHTML = toasts.map(t => `
    <div class="toast toast-${t.type}" data-id="${t.id}">
      <span class="toast-icon">${toastIcon(t.type)}</span>
      ${t.message}
    </div>
  `).join('');
}

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function priorityLabel(p: Priority): string {
  return { [Priority.Critical]: 'Критичний', [Priority.High]: 'Високий', [Priority.Medium]: 'Середній', [Priority.Low]: 'Низький' }[p];
}
function typeLabel(t: EventType): string {
  return { meeting: 'Зустріч', task: 'Завдання', reminder: 'Нагадування' }[t];
}
function typeIcon(t: EventType | 'all'): string {
  return { all: '🗂', meeting: '🤝', task: '✅', reminder: '🔔' }[t];
}
function priorityIcon(p: Priority): string {
  return { [Priority.Critical]: '🔴', [Priority.High]: '🟠', [Priority.Medium]: '🟡', [Priority.Low]: '🟢' }[p];
}
function statusLabel(s: string): string {
  const m: Record<string, string> = {
    'todo': 'До виконання', 'in-progress': 'В процесі',
    'review': 'На перевірці', 'done': 'Виконано', 'cancelled': 'Скасовано',
  };
  return m[s] ?? s;
}
function channelIcon(c: string): string {
  return { email: '📧', sms: '💬', push: '📲', slack: '💼' }[c] ?? '📢';
}

function getFilteredEvents(): AppEvent[] {
  let events = [...manager.getAllEvents()];
  if (state.filterType !== 'all') events = events.filter(e => e.type === state.filterType);
  if (state.filterPriority !== 'all') events = events.filter(e => e.priority === state.filterPriority);
  if (state.searchQuery.trim()) {
    const q = state.searchQuery.toLowerCase();
    events = events.filter(e =>
      e.title.toLowerCase().includes(q) ||
      e.description.toLowerCase().includes(q) ||
      e.tags.some(t => t.toLowerCase().includes(q))
    );
  }
  return sortByDate(events);
}

function esc(s: string): string {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─────────────────────────────────────────────
// Render: Header
// ─────────────────────────────────────────────
function renderHeader(): string {
  return `
    <header class="header">
      <div class="header-logo">
        <div class="header-logo-icon">⚡</div>
        <div>
          <h1>EventFlow</h1>
          <span>Менеджер подій</span>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" id="btn-create-event">
          <span>＋</span> Нова подія
        </button>
      </div>
    </header>
  `;
}

// ─────────────────────────────────────────────
// Render: Stats Dashboard
// ─────────────────────────────────────────────
function renderStats(): string {
  const all = manager.count;
  const meetings = manager.getEventsByType('meeting').length;
  const tasks = manager.getEventsByType('task').length;
  const reminders = manager.getEventsByType('reminder').length;

  const cards = [
    { type: 'all', icon: '🗂', count: all, label: 'Всього подій' },
    { type: 'meeting', icon: '🤝', count: meetings, label: 'Зустрічей' },
    { type: 'task', icon: '✅', count: tasks, label: 'Завдань' },
    { type: 'reminder', icon: '🔔', count: reminders, label: 'Нагадувань' },
  ];

  return `
    <div class="stats-grid">
      ${cards.map(c => `
        <div class="stat-card ${state.filterType === c.type ? 'active' : ''}"
             data-type="${c.type}"
             data-action="filter-type"
             data-value="${c.type}"
             role="button" tabindex="0"
             aria-label="Фільтр: ${c.label}">
          <span class="stat-icon">${c.icon}</span>
          <div class="stat-info">
            <div class="stat-count">${c.count}</div>
            <div class="stat-label">${c.label}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

// ─────────────────────────────────────────────
// Render: Filter Bar
// ─────────────────────────────────────────────
function renderFilterBar(): string {
  const types: (FilterType)[] = ['all', 'meeting', 'task', 'reminder'];
  const priorities: (FilterPriority)[] = ['all', Priority.Critical, Priority.High, Priority.Medium, Priority.Low];
  const priorityNames: Record<string, string> = {
    all: 'Всі', critical: 'Критичний', high: 'Високий', medium: 'Середній', low: 'Низький',
  };

  return `
    <div class="filter-bar">
      <span class="filter-label">Тип</span>
      <div class="filter-chips">
        ${types.map(t => `
          <button class="chip ${state.filterType === t ? 'active' : ''}"
                  data-action="filter-type" data-value="${t}"
                  aria-label="Тип: ${t === 'all' ? 'Всі' : typeLabel(t as EventType)}">
            ${typeIcon(t)} ${t === 'all' ? 'Всі' : typeLabel(t as EventType)}
          </button>
        `).join('')}
      </div>

      <div class="filter-divider"></div>
      <span class="filter-label">Пріоритет</span>
      <div class="filter-chips">
        ${priorities.map(p => `
          <button class="chip ${state.filterPriority === p ? 'active' : ''}"
                  data-action="filter-priority" data-value="${p}"
                  aria-label="Пріоритет: ${priorityNames[p] ?? p}">
            ${p === 'all' ? '' : priorityIcon(p as Priority)} ${priorityNames[p] ?? p}
          </button>
        `).join('')}
      </div>

      <div class="filter-search">
        <span class="search-icon">🔍</span>
        <input type="text" id="search-input" placeholder="Пошук подій…"
               value="${esc(state.searchQuery)}" aria-label="Пошук подій" />
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────
// Render: Event Card
// ─────────────────────────────────────────────
function renderEventCard(event: AppEvent): string {
  let extras = '';

  if (isMeetingEvent(event)) {
    extras += `
      <div class="card-meta-row">
        <span class="icon">${event.isOnline ? '🌐' : '📍'}</span>
        <span>${esc(event.location)}</span>
      </div>
      <div class="card-meta-row">
        <span class="icon">👥</span>
        <span>${event.attendees.length} учасник${event.attendees.length === 1 ? '' : 'ів'}</span>
      </div>
    `;
  } else if (isTaskEvent(event)) {
    const done = event.subtasks.filter(s => s.completed).length;
    const total = event.subtasks.length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    extras += `
      <div class="card-meta-row">
        <span class="icon">👤</span>
        <span>${esc(event.assignee)}</span>
        <span class="status-badge status-${event.status}" style="margin-left:auto">
          ${statusLabel(event.status)}
        </span>
      </div>
    `;
    if (total > 0) {
      extras += `
        <div class="card-progress">
          <div class="progress-label">
            <span>Підзадачі</span><span>${done}/${total}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
    }
  } else if (isReminderEvent(event)) {
    extras += `
      <div class="card-meta-row">
        <span class="icon">🔁</span>
        <span>${{ daily: 'Щодня', weekly: 'Щотижня', monthly: 'Щомісяця', none: 'Без повтору' }[event.repeatInterval]}</span>
      </div>
      <div class="card-meta-row">
        <span class="icon">📬</span>
        <span>${event.notificationChannels.join(', ')}</span>
      </div>
    `;
  }

  const tagsHtml = event.tags.length > 0
    ? `<div class="card-tags">${event.tags.map(t => `<span class="tag">#${esc(t)}</span>`).join('')}</div>`
    : '';

  return `
    <article class="event-card" data-type="${event.type}" data-id="${event.id}"
             data-action="open-event" role="button" tabindex="0"
             aria-label="${esc(event.title)}">
      <div class="card-header">
        <span class="card-type-badge">${typeIcon(event.type)} ${typeLabel(event.type)}</span>
        <span class="priority-dot" data-priority="${event.priority}"
              title="${priorityLabel(event.priority)}"></span>
      </div>
      <h3 class="card-title">${esc(event.title)}</h3>
      <p class="card-description">${esc(event.description)}</p>
      <div class="card-meta">
        <div class="card-meta-row">
          <span class="icon">📅</span>
          <span>${formatDate(event.startDate)}</span>
        </div>
        ${extras}
      </div>
      ${tagsHtml}
    </article>
  `;
}

// ─────────────────────────────────────────────
// Render: Events List
// ─────────────────────────────────────────────
function renderEventsList(): string {
  const events = getFilteredEvents();
  const title = state.filterType === 'all' ? 'Всі події' : typeLabel(state.filterType as EventType);

  return `
    <div class="events-header">
      <h2>${title}</h2>
      <span class="events-count-badge">${events.length} ${events.length === 1 ? 'подія' : 'подій'}</span>
    </div>
    <div class="events-grid" id="events-grid">
      ${events.length > 0
        ? events.map(renderEventCard).join('')
        : `<div class="empty-state">
             <div class="empty-state-icon">🔍</div>
             <p>Нічого не знайдено.<br>Спробуйте змінити фільтри або <button class="btn btn-ghost btn-sm" data-action="create-event-empty">додати нову подію</button>.</p>
           </div>`
      }
    </div>
  `;
}

// ─────────────────────────────────────────────
// Render: Event Detail Modal
// ─────────────────────────────────────────────
function renderDetailModal(event: AppEvent): string {
  let specificSection = '';

  if (isMeetingEvent(event)) {
    const attendeesHtml = event.attendees.map(a => `
      <div class="attendee-item">
        <div class="attendee-avatar">${a.name.charAt(0)}</div>
        <div class="attendee-info">
          <div class="attendee-name">${esc(a.name)}</div>
          <div class="attendee-email">${esc(a.email)}</div>
        </div>
        <span class="attendee-status status-${a.status}">${
          { accepted: '✓ Прийнято', declined: '✗ Відмовлено', tentative: '? Можливо', pending: '… Очікує' }[a.status]
        }</span>
      </div>
    `).join('');

    specificSection = `
      <div class="detail-grid">
        <div class="detail-item">
          <div class="detail-item-label">Розташування</div>
          <div class="detail-item-value">${event.isOnline ? '🌐' : '📍'} ${esc(event.location)}</div>
        </div>
        <div class="detail-item">
          <div class="detail-item-label">Формат</div>
          <div class="detail-item-value">${event.isOnline ? 'Онлайн' : 'Офлайн'}</div>
        </div>
        ${event.meetingUrl ? `<div class="detail-item" style="grid-column:1/-1">
          <div class="detail-item-label">Посилання</div>
          <div class="detail-item-value"><a href="${esc(event.meetingUrl)}" target="_blank" style="color:var(--meeting-color)">${esc(event.meetingUrl)}</a></div>
        </div>` : ''}
      </div>
      <div class="detail-section">
        <div class="detail-section-title">Учасники (${event.attendees.length})</div>
        <div class="attendees-list">${attendeesHtml}</div>
      </div>
      ${event.agenda ? `<div class="detail-section">
        <div class="detail-section-title">Agenda</div>
        <pre style="font-family:var(--font);font-size:0.88rem;color:var(--text-secondary);white-space:pre-wrap">${esc(event.agenda)}</pre>
      </div>` : ''}
    `;
  } else if (isTaskEvent(event)) {
    const done = event.subtasks.filter(s => s.completed).length;
    const pct = event.subtasks.length > 0 ? Math.round((done / event.subtasks.length) * 100) : 0;
    const subtasksHtml = event.subtasks.map(s => `
      <div class="subtask-item ${s.completed ? 'done' : ''}">
        <div class="subtask-check">${s.completed ? '✓' : ''}</div>
        <span class="subtask-title">${esc(s.title)}</span>
      </div>
    `).join('');

    specificSection = `
      <div class="detail-grid">
        <div class="detail-item">
          <div class="detail-item-label">Відповідальний</div>
          <div class="detail-item-value">👤 ${esc(event.assignee)}</div>
        </div>
        <div class="detail-item">
          <div class="detail-item-label">Статус</div>
          <div class="detail-item-value"><span class="status-badge status-${event.status}">${statusLabel(event.status)}</span></div>
        </div>
        <div class="detail-item">
          <div class="detail-item-label">Дедлайн</div>
          <div class="detail-item-value">📅 ${formatDate(event.dueDate)}</div>
        </div>
        <div class="detail-item">
          <div class="detail-item-label">Години</div>
          <div class="detail-item-value">
            ${event.estimatedHours ? `🕐 ${event.estimatedHours}г` : '—'}
            ${event.actualHours ? ` / факт: ${event.actualHours}г` : ''}
          </div>
        </div>
      </div>
      ${event.subtasks.length > 0 ? `
        <div class="detail-section">
          <div class="detail-section-title">Підзадачі — ${done}/${event.subtasks.length} (${pct}%)</div>
          <div class="card-progress" style="margin-bottom:12px">
            <div class="progress-bar">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <div class="subtasks-list">${subtasksHtml}</div>
        </div>
      ` : ''}
    `;
  } else if (isReminderEvent(event)) {
    const channels = event.notificationChannels.map(c =>
      `<span class="channel-badge">${channelIcon(c)} ${c}</span>`
    ).join('');

    specificSection = `
      <div class="detail-grid">
        <div class="detail-item">
          <div class="detail-item-label">Час нагадування</div>
          <div class="detail-item-value">🔔 ${formatDate(event.reminderTime)}</div>
        </div>
        <div class="detail-item">
          <div class="detail-item-label">Повтор</div>
          <div class="detail-item-value">🔁 ${{ daily:'Щодня', weekly:'Щотижня', monthly:'Щомісяця', none:'Без повтору'}[event.repeatInterval]}</div>
        </div>
        ${event.snoozeMinutes ? `<div class="detail-item">
          <div class="detail-item-label">Відкласти</div>
          <div class="detail-item-value">⏰ ${event.snoozeMinutes} хв</div>
        </div>` : ''}
        <div class="detail-item">
          <div class="detail-item-label">Підтверджено</div>
          <div class="detail-item-value">${event.isAcknowledged ? '✅ Так' : '⏳ Ні'}</div>
        </div>
      </div>
      <div class="detail-section">
        <div class="detail-section-title">Канали сповіщень</div>
        <div class="channels-list">${channels}</div>
      </div>
    `;
  }

  return `
    <div class="modal-overlay" id="modal-overlay" data-action="close-modal">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-header">
          <h2 class="modal-title" id="modal-title">Деталі події</h2>
          <button class="modal-close" data-action="close-modal" aria-label="Закрити">✕</button>
        </div>
        <div class="modal-body">
          <div class="detail-type-header">
            <span class="card-type-badge detail-badge" style="font-size:0.85rem">
              ${typeIcon(event.type)} ${typeLabel(event.type)}
            </span>
            <span class="priority-dot" data-priority="${event.priority}" style="width:10px;height:10px"></span>
            <span style="font-size:0.82rem;color:var(--text-muted)">${priorityLabel(event.priority)}</span>
          </div>
          <h3 class="detail-title">${esc(event.title)}</h3>
          <p class="detail-description">${esc(event.description)}</p>

          <div class="detail-grid">
            <div class="detail-item">
              <div class="detail-item-label">Початок</div>
              <div class="detail-item-value">📅 ${formatDate(event.startDate)}</div>
            </div>
            <div class="detail-item">
              <div class="detail-item-label">Кінець</div>
              <div class="detail-item-value">📅 ${formatDate(event.endDate)}</div>
            </div>
          </div>

          ${specificSection}

          ${event.tags.length > 0 ? `
            <div class="detail-section">
              <div class="detail-section-title">Теги</div>
              <div class="card-tags">${event.tags.map(t => `<span class="tag">#${esc(t)}</span>`).join('')}</div>
            </div>
          ` : ''}

          <p style="font-size:0.72rem;color:var(--text-muted);margin-top:var(--space-lg)">
            ID: ${event.id} · Створено: ${formatDate(event.createdAt)}
          </p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-danger btn-sm" data-action="delete-event" data-id="${event.id}">
            🗑 Видалити
          </button>
          <button class="btn btn-ghost btn-sm" data-action="close-modal">Закрити</button>
          <button class="btn btn-primary btn-sm" data-action="edit-event" data-id="${event.id}">
            ✏️ Редагувати
          </button>
        </div>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────
// Render: Create/Edit Form Modal
// ─────────────────────────────────────────────
function renderFormModal(event?: AppEvent): string {
  const isEdit = !!event;
  const type: EventType = isEdit ? event!.type : state.createEventType;

  const v = (field: string): string => {
    if (!isEdit) return '';
    const e = (event as unknown) as Record<string, unknown>;
    const val = e[field];
    if (val instanceof Date) return val.toISOString().slice(0, 16);
    return typeof val === 'string' ? esc(val) : String(val ?? '');
  };

  const curTags: string[] = isEdit ? [...event!.tags] : [...state.tags];

  // Type selector (only for create)
  const typeSelector = !isEdit ? `
    <div class="form-section-title">Тип події</div>
    <div class="type-selector">
      ${(['meeting', 'task', 'reminder'] as EventType[]).map(t => `
        <button type="button" class="type-btn ${type === t ? 'active' : ''}"
                data-action="select-type" data-type="${t}">
          <span class="type-icon">${typeIcon(t)}</span>
          ${typeLabel(t)}
        </button>
      `).join('')}
    </div>
  ` : '';

  // Meeting-specific fields
  const meetingFields = type === 'meeting' ? `
    <div class="form-section-title">Деталі зустрічі</div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Розташування <span class="required">*</span></label>
        <input class="form-control" id="f-location" type="text"
               placeholder="Офіс / Online" value="${isEdit && isMeetingEvent(event!) ? esc(event!.location) : ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Формат</label>
        <select class="form-control" id="f-isOnline">
          <option value="false" ${isEdit && isMeetingEvent(event!) && !event!.isOnline ? 'selected' : ''}>Офлайн</option>
          <option value="true"  ${isEdit && isMeetingEvent(event!) && event!.isOnline ? 'selected' : ''}>Онлайн</option>
        </select>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">URL зустрічі</label>
      <input class="form-control" id="f-meetingUrl" type="url"
             placeholder="https://meet.example.com/..." value="${isEdit && isMeetingEvent(event!) ? esc(event!.meetingUrl ?? '') : ''}">
    </div>
    <div class="form-group">
      <label class="form-label">Agenda</label>
      <textarea class="form-control" id="f-agenda" placeholder="Пункти порядку денного…" rows="3">${isEdit && isMeetingEvent(event!) ? esc(event!.agenda ?? '') : ''}</textarea>
    </div>
  ` : '';

  // Task-specific fields
  const taskFields = type === 'task' ? `
    <div class="form-section-title">Деталі завдання</div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Відповідальний <span class="required">*</span></label>
        <input class="form-control" id="f-assignee" type="text"
               placeholder="Ім'я виконавця" value="${isEdit && isTaskEvent(event!) ? esc(event!.assignee) : ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Статус</label>
        <select class="form-control" id="f-status">
          ${['todo','in-progress','review','done','cancelled'].map(s =>
            `<option value="${s}" ${isEdit && isTaskEvent(event!) && event!.status === s ? 'selected' : ''}>${statusLabel(s)}</option>`
          ).join('')}
        </select>
      </div>
    </div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Дедлайн</label>
        <input class="form-control" id="f-dueDate" type="datetime-local"
               value="${isEdit && isTaskEvent(event!) ? event!.dueDate.toISOString().slice(0,16) : ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Оцінка (год.)</label>
        <input class="form-control" id="f-estimatedHours" type="number" min="0" step="0.5"
               placeholder="0" value="${isEdit && isTaskEvent(event!) ? (event!.estimatedHours ?? '') : ''}">
      </div>
    </div>
  ` : '';

  // Reminder-specific fields
  const reminderFields = type === 'reminder' ? `
    <div class="form-section-title">Деталі нагадування</div>
    <div class="form-row">
      <div class="form-group">
        <label class="form-label">Час нагадування <span class="required">*</span></label>
        <input class="form-control" id="f-reminderTime" type="datetime-local"
               value="${isEdit && isReminderEvent(event!) ? event!.reminderTime.toISOString().slice(0,16) : ''}">
      </div>
      <div class="form-group">
        <label class="form-label">Повтор</label>
        <select class="form-control" id="f-repeatInterval">
          ${['none','daily','weekly','monthly'].map(r =>
            `<option value="${r}" ${isEdit && isReminderEvent(event!) && event!.repeatInterval === r ? 'selected' : ''}>
              ${{ none:'Без повтору', daily:'Щодня', weekly:'Щотижня', monthly:'Щомісяця'}[r]}
            </option>`
          ).join('')}
        </select>
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Канали сповіщень</label>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${['email','sms','push','slack'].map(c => {
          const checked = isEdit && isReminderEvent(event!) && event!.notificationChannels.includes(c as never);
          return `<label style="display:flex;align-items:center;gap:5px;font-size:0.85rem;cursor:pointer;color:var(--text-secondary)">
            <input type="checkbox" id="f-ch-${c}" value="${c}" ${checked ? 'checked' : ''}
                   style="accent-color:var(--reminder-color)">
            ${channelIcon(c)} ${c}
          </label>`;
        }).join('')}
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Відкласти (хвилин)</label>
      <input class="form-control" id="f-snoozeMinutes" type="number" min="0" step="5"
             placeholder="30" value="${isEdit && isReminderEvent(event!) ? (event!.snoozeMinutes ?? '') : ''}">
    </div>
  ` : '';

  return `
    <div class="modal-overlay" id="modal-overlay" data-action="close-modal">
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="form-modal-title"
           style="max-width:640px">
        <div class="modal-header">
          <h2 class="modal-title" id="form-modal-title">
            ${isEdit ? `✏️ Редагувати: ${esc(event!.title.slice(0,30))}${event!.title.length > 30 ? '…' : ''}` : '＋ Нова подія'}
          </h2>
          <button class="modal-close" data-action="close-modal" aria-label="Закрити">✕</button>
        </div>
        <div class="modal-body">
          <form id="event-form" novalidate>
            ${typeSelector}

            <div class="form-section-title">Загальні дані</div>
            <div class="form-group">
              <label class="form-label" for="f-title">Назва <span class="required">*</span></label>
              <input class="form-control" id="f-title" type="text"
                     placeholder="Введіть назву події…" value="${isEdit ? esc(event!.title) : ''}" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="f-description">Опис</label>
              <textarea class="form-control" id="f-description" rows="2"
                        placeholder="Короткий опис…">${isEdit ? esc(event!.description) : ''}</textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="f-startDate">Початок <span class="required">*</span></label>
                <input class="form-control" id="f-startDate" type="datetime-local"
                       value="${isEdit ? v('startDate') : ''}">
              </div>
              <div class="form-group">
                <label class="form-label" for="f-endDate">Кінець <span class="required">*</span></label>
                <input class="form-control" id="f-endDate" type="datetime-local"
                       value="${isEdit ? v('endDate') : ''}">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="f-priority">Пріоритет</label>
              <select class="form-control" id="f-priority">
                ${[Priority.Low, Priority.Medium, Priority.High, Priority.Critical].map(p =>
                  `<option value="${p}" ${isEdit && event!.priority === p ? 'selected' : ''}>${priorityIcon(p)} ${priorityLabel(p)}</option>`
                ).join('')}
              </select>
            </div>

            ${meetingFields}${taskFields}${reminderFields}

            <div class="form-group">
              <label class="form-label">Теги</label>
              <div class="tags-input-wrapper" id="tags-wrapper">
                ${curTags.map(t => `
                  <span class="tag-pill" data-tag="${esc(t)}">
                    #${esc(t)}
                    <button type="button" class="tag-remove" data-action="remove-tag" data-tag="${esc(t)}">×</button>
                  </span>
                `).join('')}
                <input type="text" class="tags-input" id="f-tags-input"
                       placeholder="${curTags.length > 0 ? 'Ще тег…' : 'Введіть тег і натисніть Enter…'}">
              </div>
            </div>
          </form>
        </div>
        <div class="modal-footer">
          ${isEdit ? `<button class="btn btn-danger btn-sm" data-action="delete-event" data-id="${event!.id}">🗑 Видалити</button>` : ''}
          <button class="btn btn-ghost btn-sm" data-action="close-modal">Скасувати</button>
          <button class="btn btn-primary btn-sm" data-action="${isEdit ? 'save-edit' : 'save-create'}"
                  data-id="${isEdit ? event!.id : ''}" data-event-type="${type}">
            ${isEdit ? '💾 Зберегти' : '＋ Створити'}
          </button>
        </div>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────
// Render: Modal container
// ─────────────────────────────────────────────
function renderModal(): string {
  if (state.modalMode === null) return '';

  if (state.modalMode === 'view' && state.selectedEventId) {
    const event = manager.findById(state.selectedEventId);
    if (event) return renderDetailModal(event);
  }
  if (state.modalMode === 'edit' && state.selectedEventId) {
    const event = manager.findById(state.selectedEventId);
    if (event) return renderFormModal(event);
  }
  if (state.modalMode === 'create') {
    return renderFormModal();
  }
  return '';
}

// ─────────────────────────────────────────────
// Full render
// ─────────────────────────────────────────────
function render(): void {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = `
    <div class="app-layout">
      ${renderHeader()}
      <main class="main-content">
        ${renderStats()}
        ${renderFilterBar()}
        ${renderEventsList()}
      </main>
    </div>
    <div id="toast-container" class="toast-container"></div>
    <div id="modal-container">${renderModal()}</div>
  `;

  attachListeners();
  renderToasts();
}

// ─────────────────────────────────────────────
// Form data collection helpers
// ─────────────────────────────────────────────
function getVal(id: string): string {
  return (document.getElementById(id) as HTMLInputElement | null)?.value.trim() ?? '';
}
function getCheckedChannels(): string[] {
  return ['email', 'sms', 'push', 'slack'].filter(c =>
    (document.getElementById(`f-ch-${c}`) as HTMLInputElement | null)?.checked
  );
}
function getCurrentTags(): string[] {
  return Array.from(document.querySelectorAll('.tag-pill[data-tag]')).map(
    el => (el as HTMLElement).dataset['tag'] ?? ''
  ).filter(Boolean);
}

// ─────────────────────────────────────────────
// Save Create
// ─────────────────────────────────────────────
function handleSaveCreate(eventType: EventType): void {
  const title = getVal('f-title');
  const startRaw = getVal('f-startDate');
  const endRaw = getVal('f-endDate');

  if (!title) { showToast('Введіть назву події', 'error'); return; }
  if (!startRaw || !endRaw) { showToast('Вкажіть дати початку та кінця', 'error'); return; }

  const startDate = new Date(startRaw);
  const endDate = new Date(endRaw);
  const tags = getCurrentTags();
  const priority = getVal('f-priority') as Priority;
  const description = getVal('f-description');

  try {
    if (eventType === 'meeting') {
      const location = getVal('f-location');
      if (!location) { showToast('Вкажіть місце проведення', 'error'); return; }
      const data: CreateEvent<MeetingEvent> = {
        type: 'meeting', title, description, startDate, endDate, priority, tags,
        attendees: [],
        location,
        isOnline: getVal('f-isOnline') === 'true',
        meetingUrl: getVal('f-meetingUrl') || undefined,
        agenda: getVal('f-agenda') || undefined,
      };
      manager.addEvent<MeetingEvent>(data);
    } else if (eventType === 'task') {
      const assignee = getVal('f-assignee');
      if (!assignee) { showToast('Вкажіть відповідального', 'error'); return; }
      const dueDateRaw = getVal('f-dueDate');
      const data: CreateEvent<TaskEvent> = {
        type: 'task', title, description, startDate, endDate, priority, tags,
        assignee,
        dueDate: dueDateRaw ? new Date(dueDateRaw) : endDate,
        status: (getVal('f-status') || 'todo') as TaskEvent['status'],
        estimatedHours: parseFloat(getVal('f-estimatedHours')) || undefined,
        subtasks: [],
      };
      manager.addEvent<TaskEvent>(data);
    } else {
      const reminderTimeRaw = getVal('f-reminderTime');
      if (!reminderTimeRaw) { showToast('Вкажіть час нагадування', 'error'); return; }
      const channels = getCheckedChannels();
      if (channels.length === 0) { showToast('Оберіть хоча б один канал', 'error'); return; }
      const data: CreateEvent<ReminderEvent> = {
        type: 'reminder', title, description, startDate, endDate, priority, tags,
        reminderTime: new Date(reminderTimeRaw),
        repeatInterval: (getVal('f-repeatInterval') || 'none') as ReminderEvent['repeatInterval'],
        notificationChannels: channels as ReminderEvent['notificationChannels'],
        snoozeMinutes: parseInt(getVal('f-snoozeMinutes')) || undefined,
        isAcknowledged: false,
      };
      manager.addEvent<ReminderEvent>(data);
    }
    showToast(`✨ Подію "${title}" створено!`, 'success');
    state.modalMode = null;
    state.tags = [];
    render();
  } catch (err) {
    if (err instanceof EventValidationError) showToast(err.message, 'error');
    else showToast('Помилка при створенні', 'error');
  }
}

// ─────────────────────────────────────────────
// Save Edit
// ─────────────────────────────────────────────
function handleSaveEdit(id: string): void {
  const event = manager.findById(id);
  if (!event) { showToast('Подію не знайдено', 'error'); return; }

  const title = getVal('f-title');
  if (!title) { showToast('Назва не може бути порожньою', 'error'); return; }

  const startRaw = getVal('f-startDate');
  const endRaw = getVal('f-endDate');
  const tags = getCurrentTags();

  try {
    const base: UpdateEvent<AppEvent> = {
      title,
      description: getVal('f-description'),
      startDate: startRaw ? new Date(startRaw) : undefined,
      endDate: endRaw ? new Date(endRaw) : undefined,
      priority: getVal('f-priority') as Priority,
      tags,
    };

    if (isMeetingEvent(event)) {
      const specific: UpdateEvent<MeetingEvent> = {
        ...base,
        location: getVal('f-location') || undefined,
        isOnline: getVal('f-isOnline') === 'true',
        meetingUrl: getVal('f-meetingUrl') || undefined,
        agenda: getVal('f-agenda') || undefined,
      };
      manager.updateEvent<MeetingEvent>(id, specific);
    } else if (isTaskEvent(event)) {
      const specific: UpdateEvent<TaskEvent> = {
        ...base,
        assignee: getVal('f-assignee') || undefined,
        status: (getVal('f-status') || undefined) as TaskEvent['status'] | undefined,
        dueDate: getVal('f-dueDate') ? new Date(getVal('f-dueDate')) : undefined,
        estimatedHours: parseFloat(getVal('f-estimatedHours')) || undefined,
      };
      manager.updateEvent<TaskEvent>(id, specific);
    } else if (isReminderEvent(event)) {
      const channels = getCheckedChannels();
      const specific: UpdateEvent<ReminderEvent> = {
        ...base,
        reminderTime: getVal('f-reminderTime') ? new Date(getVal('f-reminderTime')) : undefined,
        repeatInterval: (getVal('f-repeatInterval') || undefined) as ReminderEvent['repeatInterval'] | undefined,
        notificationChannels: channels.length > 0
          ? (channels as ReminderEvent['notificationChannels'])
          : undefined,
        snoozeMinutes: parseInt(getVal('f-snoozeMinutes')) || undefined,
      };
      manager.updateEvent<ReminderEvent>(id, specific);
    }

    showToast(`💾 Подію "${title}" оновлено`, 'success');
    state.modalMode = null;
    render();
  } catch (err) {
    if (err instanceof EventValidationError) showToast(err.message, 'error');
    else if (err instanceof EventNotFoundError) showToast(err.message, 'error');
    else showToast('Помилка при оновленні', 'error');
  }
}

// ─────────────────────────────────────────────
// Delete
// ─────────────────────────────────────────────
function handleDelete(id: string): void {
  const event = manager.findById(id);
  if (!event) { showToast('Подію не знайдено', 'error'); return; }
  const title = event.title;
  try {
    manager.removeEvent(id);
    showToast(`🗑 "${title}" видалено`, 'info');
    state.modalMode = null;
    state.selectedEventId = null;
    render();
  } catch (err) {
    if (err instanceof EventNotFoundError) showToast(err.message, 'error');
    else showToast('Помилка при видаленні', 'error');
  }
}

// ─────────────────────────────────────────────
// Tags input handling
// ─────────────────────────────────────────────
function attachTagsInput(): void {
  const input = document.getElementById('f-tags-input') as HTMLInputElement | null;
  const wrapper = document.getElementById('tags-wrapper');
  if (!input || !wrapper) return;

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = input.value.trim().replace(/,/g, '');
      if (!tag) return;
      const existing = getCurrentTags();
      if (existing.includes(tag)) { input.value = ''; return; }
      const pill = document.createElement('span');
      pill.className = 'tag-pill';
      pill.dataset['tag'] = tag;
      pill.innerHTML = `#${esc(tag)}<button type="button" class="tag-remove" data-action="remove-tag" data-tag="${esc(tag)}">×</button>`;
      wrapper.insertBefore(pill, input);
      input.value = '';
      pill.querySelector('[data-action="remove-tag"]')?.addEventListener('click', () => pill.remove());
    }
    if (e.key === 'Backspace' && input.value === '') {
      const pills = wrapper.querySelectorAll('.tag-pill');
      pills[pills.length - 1]?.remove();
    }
  });

  wrapper.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('[data-action="remove-tag"]');
    if (btn) (btn.closest('.tag-pill') as HTMLElement)?.remove();
  });

  wrapper.addEventListener('click', () => input.focus());
}

// ─────────────────────────────────────────────
// Event Listeners
// ─────────────────────────────────────────────
function attachListeners(): void {
  const app = document.getElementById('app');
  if (!app) return;

  // Delegated click handler
  app.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const el = target.closest('[data-action]') as HTMLElement | null;
    if (!el) return;
    const action = el.dataset['action'];
    const id = el.dataset['id'];

    switch (action) {
      case 'filter-type': {
        const val = el.dataset['value'] as FilterType;
        state.filterType = val;
        render();
        break;
      }
      case 'filter-priority': {
        const val = el.dataset['value'] as FilterPriority;
        state.filterPriority = val;
        render();
        break;
      }
      case 'open-event': {
        const card = el.closest('[data-id]') as HTMLElement | null;
        const evId = card?.dataset['id'];
        if (evId) {
          state.selectedEventId = evId;
          state.modalMode = 'view';
          render();
        }
        break;
      }
      case 'close-modal':
        if (el.id === 'modal-overlay' && (e.target as HTMLElement).id !== 'modal-overlay') return;
        state.modalMode = null;
        state.selectedEventId = null;
        render();
        break;
      case 'edit-event':
        if (id) {
          state.selectedEventId = id;
          state.modalMode = 'edit';
          render();
        }
        break;
      case 'delete-event':
        if (id && confirm('Видалити цю подію?')) handleDelete(id);
        break;
      case 'save-create': {
        const evType = el.dataset['eventType'] as EventType;
        handleSaveCreate(evType);
        break;
      }
      case 'save-edit':
        if (id) handleSaveEdit(id);
        break;
      case 'select-type': {
        const t = el.dataset['type'] as EventType;
        state.createEventType = t;
        state.tags = getCurrentTags();
        // Re-render only modal body
        const mc = document.getElementById('modal-container');
        if (mc) mc.innerHTML = renderFormModal();
        attachListeners();
        break;
      }
      case 'create-event-empty':
      case 'btn-create': // fallthrough for btn
        state.modalMode = 'create';
        state.tags = [];
        render();
        break;
    }
  });

  // Create event button in header
  document.getElementById('btn-create-event')?.addEventListener('click', () => {
    state.modalMode = 'create';
    state.tags = [];
    render();
  });

  // Search input
  const searchInput = document.getElementById('search-input') as HTMLInputElement | null;
  searchInput?.addEventListener('input', (e) => {
    state.searchQuery = (e.target as HTMLInputElement).value;
    const grid = document.getElementById('events-grid');
    if (grid) {
      const events = getFilteredEvents();
      grid.innerHTML = events.length > 0
        ? events.map(renderEventCard).join('')
        : `<div class="empty-state"><div class="empty-state-icon">🔍</div><p>Нічого не знайдено.</p></div>`;
    }
  });

  // Tags input in form
  attachTagsInput();

  // Keyboard: Esc to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modalMode !== null) {
      state.modalMode = null;
      state.selectedEventId = null;
      render();
    }
  }, { once: true });

  // Card keyboard navigation
  app.querySelectorAll('[data-action="open-event"]').forEach(card => {
    card.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter') {
        (card as HTMLElement).click();
      }
    });
  });
}

// ─────────────────────────────────────────────
// Bootstrap
// ─────────────────────────────────────────────
render();
