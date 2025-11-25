import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Task {
  id: string;
  title: string;
  notes?: string;
  completed: boolean;
  createdAt: string; // ISO string
  updatedAt?: string; // ISO string
}

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private readonly STORAGE_KEY = 'todo_tasks_v1';

  private readonly _tasks$ = new BehaviorSubject<Task[]>([]);
  readonly tasks$ = this._tasks$.asObservable();

  constructor() {
    this.loadFromStorage();
  }

  /** Load tasks from LocalStorage on app start */
  private loadFromStorage(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (!raw) {
        this._tasks$.next([]);
        return;
      }
      const parsed = JSON.parse(raw) as Task[];
      // Basic validation / migration
      const tasks = (parsed || []).map((t) => ({
        ...t,
        completed: !!t.completed,
      }));
      this._tasks$.next(tasks);
    } catch (err) {
      console.error(
        '[TaskService] Failed to parse tasks from LocalStorage',
        err
      );
      this._tasks$.next([]);
    }
  }

  /** Persist tasks to LocalStorage */
  private saveToStorage(): void {
    try {
      const tasks = this._tasks$.getValue();
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(tasks));
    } catch (err) {
      console.error('[TaskService] Failed to save tasks to LocalStorage', err);
    }
  }

  /** Generate unique ID for new tasks */
  private generateId(): string {
    if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      return crypto.randomUUID();
    }
    return (
      'task_' +
      Date.now().toString(36) +
      '_' +
      Math.random().toString(36).substring(2, 9)
    );
  }

  /** Get snapshot of tasks */
  getTasksSnapshot(): Task[] {
    return this._tasks$.getValue();
  }

  /** Create a new task */
  createTask(payload: { title: string; notes?: string }): Task {
    const now = new Date().toISOString();
    const newTask: Task = {
      id: this.generateId(),
      title: payload.title.trim(),
      notes: payload.notes?.trim() || '',
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    const tasks = [...this._tasks$.getValue(), newTask];
    this._tasks$.next(tasks);
    this.saveToStorage();

    return newTask;
  }

  /** Update existing task by ID */
  updateTask(
    id: string,
    changes: Partial<Pick<Task, 'title' | 'notes' | 'completed'>>
  ): Task | null {
    const tasks = this._tasks$.getValue();
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) {
      return null;
    }

    const now = new Date().toISOString();
    const updatedTask: Task = {
      ...tasks[index],
      ...changes,
      title:
        changes.title !== undefined ? changes.title.trim() : tasks[index].title,
      notes:
        changes.notes !== undefined
          ? (changes.notes || '').trim()
          : tasks[index].notes || '',
      updatedAt: now,
    };

    const updatedTasks = [...tasks];
    updatedTasks[index] = updatedTask;
    this._tasks$.next(updatedTasks);
    this.saveToStorage();

    return updatedTask;
  }

  /** Toggle completion state */
  toggleCompleted(id: string): Task | null {
    const tasks = this._tasks$.getValue();
    const task = tasks.find((t) => t.id === id);
    if (!task) return null;

    return this.updateTask(id, { completed: !task.completed });
  }

  /** Delete task by ID */
  deleteTask(id: string): void {
    const tasks = this._tasks$.getValue();
    const updated = tasks.filter((t) => t.id !== id);
    this._tasks$.next(updated);
    this.saveToStorage();
  }

  /** Clear all completed tasks (optional helper) */
  clearCompleted(): void {
    const tasks = this._tasks$.getValue();
    const updated = tasks.filter((t) => !t.completed);
    this._tasks$.next(updated);
    this.saveToStorage();
  }
}
