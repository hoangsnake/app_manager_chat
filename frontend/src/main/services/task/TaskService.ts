import { app, BrowserWindow, Notification } from 'electron';
import * as fs from 'fs';
import * as fsPromises from 'fs/promises';
import * as path from 'path';

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  project?: string;
  tags: string[];
  startDate?: string; // ISO
  dueDate?: string; // ISO string
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  reminderOffsets?: number[]; // minutes before due date: 5/15/30/60
}

export interface TaskFilters {
  status?: TaskStatus | 'all';
  priority?: TaskPriority | 'all';
  dateFilter?: 'all' | 'today' | 'tomorrow' | 'week' | 'overdue' | 'upcoming' | 'completed';
  search?: string;
  tag?: string;
  project?: string;
}

export interface TaskStats {
  total: number;
  byStatus: Record<TaskStatus, number>;
  byPriority: Record<TaskPriority, number>;
  completedByDate: Record<string, number>;
  overdue: number;
}

export class TaskService {
  private storagePath: string;
  private tasks: Task[] = [];
  private reminderTimers: Map<string, NodeJS.Timeout[]> = new Map();

  constructor() {
    this.storagePath = path.join(app.getPath('userData'), 'tasks.json');
  }

  async initialize(): Promise<void> {
    await this.ensureStorage();
    await this.load();
    this.rescheduleAllReminders();
  }

  async list(filters?: TaskFilters): Promise<Task[]> {
    const normalized = (filters || {}) as TaskFilters;
    const now = new Date();

    return this.tasks.filter((task) => {
      if (normalized.status && normalized.status !== 'all' && task.status !== normalized.status) {
        return false;
      }

      if (normalized.priority && normalized.priority !== 'all' && task.priority !== normalized.priority) {
        return false;
      }

      if (normalized.project && task.project !== normalized.project) {
        return false;
      }

      if (normalized.tag && !task.tags.includes(normalized.tag)) {
        return false;
      }

      if (normalized.search) {
        const term = normalized.search.toLowerCase();
        const haystack = [
          task.title,
          task.description || '',
          task.project || '',
          task.tags.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }

      if (normalized.dateFilter && normalized.dateFilter !== 'all') {
        if (!task.dueDate) return false;
        const due = new Date(task.dueDate);
        const isToday = this.isSameDay(due, now);
        const isTomorrow = this.isSameDay(due, this.addDays(now, 1));
        const isOverdue = due.getTime() < now.getTime();
        const isThisWeek = this.isSameWeek(due, now);

        if (normalized.dateFilter === 'today' && !isToday) return false;
        if (normalized.dateFilter === 'tomorrow' && !isTomorrow) return false;
        if (normalized.dateFilter === 'week' && !isThisWeek) return false;
        if (normalized.dateFilter === 'overdue' && (!isOverdue || task.status === 'done')) return false;
        if (normalized.dateFilter === 'completed' && task.status !== 'done') return false;
      }

      return true;
    });
  }

  async create(payload: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>): Promise<Task> {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...payload,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now,
      updatedAt: now,
      tags: payload.tags || [],
      reminderOffsets: payload.reminderOffsets?.length ? payload.reminderOffsets : [5, 15, 30, 60],
    };

    this.tasks.unshift(newTask);
    await this.persist();
    this.scheduleReminders(newTask);
    return newTask;
  }

  async update(id: string, patch: Partial<Task>): Promise<Task> {
    const idx = this.tasks.findIndex((t) => t.id === id);
    if (idx === -1) {
      throw new Error('Task not found');
    }

    const existing = this.tasks[idx];
    const updated: Task = {
      ...existing,
      ...patch,
      updatedAt: new Date().toISOString(),
    };

    if (updated.status === 'done' && !existing.completedAt) {
      updated.completedAt = updated.updatedAt;
    } else if (updated.status !== 'done') {
      updated.completedAt = undefined;
    }

    this.tasks[idx] = updated;
    await this.persist();
    this.scheduleReminders(updated);
    return updated;
  }

  async remove(id: string): Promise<void> {
    this.tasks = this.tasks.filter((t) => t.id !== id);
    this.cancelReminders(id);
    await this.persist();
  }

  async stats(): Promise<TaskStats> {
    const byStatus: Record<TaskStatus, number> = {
      todo: 0,
      in_progress: 0,
      done: 0,
    };
    const byPriority: Record<TaskPriority, number> = {
      low: 0,
      medium: 0,
      high: 0,
    };
    const completedByDate: Record<string, number> = {};
    let overdue = 0;
    const now = new Date();

    this.tasks.forEach((task) => {
      byStatus[task.status]++;
      byPriority[task.priority]++;

      if (task.status !== 'done' && task.dueDate && new Date(task.dueDate) < now) {
        overdue++;
      }

      if (task.completedAt) {
        const key = task.completedAt.slice(0, 10);
        completedByDate[key] = (completedByDate[key] || 0) + 1;
      }
    });

    return {
      total: this.tasks.length,
      byStatus,
      byPriority,
      completedByDate,
      overdue,
    };
  }

  async search(term: string): Promise<Task[]> {
    if (!term.trim()) return this.tasks;
    return this.list({ search: term });
  }

  async export(format: 'json' | 'csv'): Promise<string> {
    if (format === 'json') {
      return JSON.stringify(this.tasks, null, 2);
    }

    const header = [
      'id',
      'title',
      'description',
      'status',
      'priority',
      'project',
      'tags',
      'startDate',
      'dueDate',
      'createdAt',
      'updatedAt',
      'completedAt',
    ].join(',');

    const rows = this.tasks.map((t) =>
      [
        t.id,
        this.escapeCsv(t.title),
        this.escapeCsv(t.description || ''),
        t.status,
        t.priority,
        this.escapeCsv(t.project || ''),
        this.escapeCsv(t.tags.join('|')),
        t.startDate || '',
        t.dueDate || '',
        t.createdAt,
        t.updatedAt,
        t.completedAt || '',
      ].join(','),
    );

    return [header, ...rows].join('\n');
  }

  async import(content: string, format: 'json' | 'csv'): Promise<{ imported: number }> {
    let imported: Task[] = [];
    if (format === 'json') {
      imported = JSON.parse(content) as Task[];
    } else {
      const lines = content.split(/\r?\n/).filter(Boolean);
      if (!lines.length) return { imported: 0 };
      const [, ...rows] = lines; // skip header
      imported = rows
        .map((row) => {
          const cols = row.split(',');
          if (cols.length < 12) return null;
          const [
            id,
            title,
            description,
            status,
            priority,
            project,
            tagsStr,
            startDate,
            dueDate,
            createdAt,
            updatedAt,
            completedAt,
          ] =
            cols;
          return {
            id: id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            title,
            description: description || undefined,
            status: status as TaskStatus,
            priority: priority as TaskPriority,
            project: project || undefined,
            tags: tagsStr ? tagsStr.split('|').filter(Boolean) : [],
            startDate: startDate || undefined,
            dueDate: dueDate || undefined,
            createdAt: createdAt || new Date().toISOString(),
            updatedAt: updatedAt || new Date().toISOString(),
            completedAt: completedAt || undefined,
          } as Task;
        })
        .filter(Boolean) as Task[];
    }

    // merge by id (replace)
    imported.forEach((t) => {
      const idx = this.tasks.findIndex((x) => x.id === t.id);
      if (idx === -1) {
        this.tasks.push({ ...t, updatedAt: t.updatedAt || new Date().toISOString() });
      } else {
        this.tasks[idx] = { ...this.tasks[idx], ...t, updatedAt: new Date().toISOString() };
      }
    });

    await this.persist();
    this.rescheduleAllReminders();
    return { imported: imported.length };
  }

  private async ensureStorage(): Promise<void> {
    const dir = path.dirname(this.storagePath);
    await fsPromises.mkdir(dir, { recursive: true });
    if (!fs.existsSync(this.storagePath)) {
      await fsPromises.writeFile(this.storagePath, '[]', 'utf-8');
    }
  }

  private async load(): Promise<void> {
    try {
      const raw = await fsPromises.readFile(this.storagePath, 'utf-8');
      this.tasks = JSON.parse(raw) as Task[];
    } catch (error) {
      console.error('Failed to load tasks from storage:', error);
      this.tasks = [];
    }
  }

  private async persist(): Promise<void> {
    await fsPromises.writeFile(this.storagePath, JSON.stringify(this.tasks, null, 2), 'utf-8');
  }

  private scheduleReminders(task: Task): void {
    this.cancelReminders(task.id);
    if (!task.dueDate || task.status === 'done') return;

    const dueTime = new Date(task.dueDate).getTime();
    const now = Date.now();
    const offsets = task.reminderOffsets?.length ? task.reminderOffsets : [5, 15, 30, 60];
    const timers: NodeJS.Timeout[] = [];

    offsets.forEach((offset) => {
      const triggerAt = dueTime - offset * 60 * 1000;
      const delay = triggerAt - now;
      if (delay > 0) {
        const timer = setTimeout(() => {
          this.showReminder(task, offset);
        }, delay);
        timers.push(timer);
      }
    });

    if (timers.length) {
      this.reminderTimers.set(task.id, timers);
    }
  }

  private cancelReminders(taskId: string): void {
    const timers = this.reminderTimers.get(taskId);
    if (timers) {
      timers.forEach((t) => clearTimeout(t));
      this.reminderTimers.delete(taskId);
    }
  }

  private rescheduleAllReminders(): void {
    this.reminderTimers.forEach((timers) => timers.forEach((t) => clearTimeout(t)));
    this.reminderTimers.clear();
    this.tasks.forEach((task) => this.scheduleReminders(task));
  }

  private showReminder(task: Task, offset: number): void {
    BrowserWindow.getAllWindows().forEach((window) => {
      if (!window.isDestroyed()) {
        window.webContents.send('app:tasks:reminder', { task, offset });
      }
    });

    if (Notification.isSupported()) {
      const notification = new Notification({
        title: `Nhắc việc trước ${offset} phút`,
        body: `${task.title}${task.project ? ` · ${task.project}` : ''}`,
        silent: false,
      });
      notification.on('click', () => {
        BrowserWindow.getAllWindows().forEach((window) => {
          if (!window.isDestroyed()) {
            window.show();
            window.focus();
            window.webContents.send('app:tasks:open-detail', { taskId: task.id });
          }
        });
      });
      notification.show();
    }
  }

  private isSameDay(a: Date, b: Date): boolean {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  private isSameWeek(a: Date, b: Date): boolean {
    const aCopy = new Date(a);
    const bCopy = new Date(b);
    aCopy.setHours(0, 0, 0, 0);
    bCopy.setHours(0, 0, 0, 0);
    const day = 24 * 60 * 60 * 1000;
    const diff = aCopy.getTime() - bCopy.getTime();
    const aWeekday = (aCopy.getDay() + 6) % 7; // Monday=0
    const bWeekday = (bCopy.getDay() + 6) % 7;
    const aWeekStart = aCopy.getTime() - aWeekday * day;
    const bWeekStart = bCopy.getTime() - bWeekday * day;
    return aWeekStart === bWeekStart;
  }

  private addDays(date: Date, days: number): Date {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
  }

  private escapeCsv(value: string): string {
    const needsQuotes = value.includes(',') || value.includes('"') || value.includes('\n');
    const escaped = value.replace(/"/g, '""');
    return needsQuotes ? `"${escaped}"` : escaped;
  }
}


