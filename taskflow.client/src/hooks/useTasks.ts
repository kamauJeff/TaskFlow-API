
import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '../services/api';
import { taskService } from '../services/taskService';

import type { Task } from '../types/task';

export type TaskStatusFilter = 'all' | 'completed' | 'pending';

export type TaskSortOption =
  | 'newest'
  | 'oldest'
  | 'title-asc'
  | 'title-desc';

const PAGE_SIZE = 10;

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  const [statusFilter, setStatusFilter] =
    useState<TaskStatusFilter>('all');

  const [sortOption, setSortOption] =
    useState<TaskSortOption>('newest');

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const loadTasks = useCallback(async (): Promise<void> => {
    setIsLoading(true);

    try {
      setError('');

      const response = await taskService.getAll({
        page,
        pageSize: PAGE_SIZE,
        search: appliedSearch || undefined,
        isCompleted:
          statusFilter === 'all'
            ? undefined
            : statusFilter === 'completed',
        sortBy: sortOption.startsWith('title')
          ? 'title'
          : 'createdAt',
        descending:
          sortOption === 'newest' ||
          sortOption === 'title-desc',
      });

      // Handle deletion of the last task on the current page.
      if (
        response.items.length === 0 &&
        page > 1 &&
        response.totalCount > 0
      ) {
        setTotalCount(response.totalCount);
        setPage((currentPage) => currentPage - 1);
        return;
      }

      setTasks(response.items);
      setTotalCount(response.totalCount);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load your tasks. Please try again.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, appliedSearch, statusFilter, sortOption]);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  function applySearch(value: string): void {
    setPage(1);
    setAppliedSearch(value.trim());
  }

  function changeStatusFilter(value: TaskStatusFilter): void {
    setStatusFilter(value);
    setPage(1);
  }

  function changeSortOption(value: TaskSortOption): void {
    setSortOption(value);
    setPage(1);
  }

  function clearSearch(): void {
    setSearchTerm('');
    setAppliedSearch('');
    setPage(1);
  }

  return {
    tasks,
    setTasks,
    totalCount,
    setTotalCount,
    page,
    setPage,
    totalPages,
    isLoading,
    error,
    setError,
    searchTerm,
    setSearchTerm,
    appliedSearch,
    statusFilter,
    sortOption,
    loadTasks,
    applySearch,
    changeStatusFilter,
    changeSortOption,
    clearSearch,
  };
}
