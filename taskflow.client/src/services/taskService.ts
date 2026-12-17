
import { api } from './api';

import type {
  Task,
  TaskListResponse,
  CreateTaskRequest,
  UpdateTaskRequest,
} from '../types/task';

export interface TaskQueryParams {
  isCompleted?: boolean;
  search?: string;
  sortBy?: string;
  descending?: boolean;
  page?: number;
  pageSize?: number;
}

function buildQueryString(filters: TaskQueryParams): string {
  const params = new URLSearchParams();

  if (filters.isCompleted !== undefined) {
    params.set('isCompleted', String(filters.isCompleted));
  }

  if (filters.search) {
    params.set('search', filters.search);
  }

  if (filters.sortBy) {
    params.set('sortBy', filters.sortBy);
  }

  if (filters.descending !== undefined) {
    params.set('descending', String(filters.descending));
  }

  if (filters.page !== undefined) {
    params.set('page', String(filters.page));
  }

  if (filters.pageSize !== undefined) {
    params.set('pageSize', String(filters.pageSize));
  }

  const query = params.toString();

  return query ? `?${query}` : '';
}

export const taskService = {
  getAll(filters: TaskQueryParams = {}): Promise<TaskListResponse> {
    const query = buildQueryString(filters);

    return api.get<TaskListResponse>(`/Tasks${query}`, true);
  },

  getById(id: number): Promise<Task> {
    return api.get<Task>(`/Tasks/${id}`, true);
  },

  create(data: CreateTaskRequest): Promise<Task> {
    return api.post<Task>('/Tasks', data, true);
  },

  update(id: number, data: UpdateTaskRequest): Promise<Task> {
    return api.put<Task>(`/Tasks/${id}`, data, true);
  },

  delete(id: number): Promise<void> {
    return api.delete<void>(`/Tasks/${id}`, true);
  },
};
