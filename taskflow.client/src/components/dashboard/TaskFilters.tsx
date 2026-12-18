
import type { FormEvent } from 'react';

import type {
  TaskSortOption,
  TaskStatusFilter,
} from '../../hooks/useTasks';

interface TaskFiltersProps {
  searchTerm: string;
  appliedSearch: string;
  statusFilter: TaskStatusFilter;
  sortOption: TaskSortOption;
  onSearchTermChange: (value: string) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
  onStatusFilterChange: (value: TaskStatusFilter) => void;
  onSortChange: (value: TaskSortOption) => void;
  onClearSearch: () => void;
}

export default function TaskFilters({
  searchTerm,
  appliedSearch,
  statusFilter,
  sortOption,
  onSearchTermChange,
  onSearch,
  onStatusFilterChange,
  onSortChange,
  onClearSearch,
}: TaskFiltersProps) {
  return (
    <section className="task-filters">
      <form className="task-search-form" onSubmit={onSearch}>
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchTermChange(event.target.value)}
          placeholder="Search tasks..."
          aria-label="Search tasks"
        />

        <button type="submit" className="search-button">
          Search
        </button>
      </form>

      <div className="task-filter-controls">
        <div className="filter-group">
          <label htmlFor="status-filter">Status</label>

          <select
            id="status-filter"
            value={statusFilter}
            onChange={(event) =>
              onStatusFilterChange(event.target.value as TaskStatusFilter)
            }
          >
            <option value="all">All tasks</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="sort-filter">Sort by</label>

          <select
            id="sort-filter"
            value={sortOption}
            onChange={(event) =>
              onSortChange(event.target.value as TaskSortOption)
            }
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title-asc">Title A–Z</option>
            <option value="title-desc">Title Z–A</option>
          </select>
        </div>
      </div>

      {appliedSearch && (
        <div className="active-search">
          <span>
            Searching for: <strong>{appliedSearch}</strong>
          </span>

          <button type="button" onClick={onClearSearch}>
            Clear search
          </button>
        </div>
      )}
    </section>
  );
}
