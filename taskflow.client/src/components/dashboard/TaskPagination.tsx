
interface TaskPaginationProps {
  page: number;
  totalPages: number;
  totalCount: number;
  isLoading: boolean;
  onPageChange: (page: number) => void;
}

export default function TaskPagination({
  page,
  totalPages,
  totalCount,
  isLoading,
  onPageChange,
}: TaskPaginationProps) {
  if (totalCount === 0) {
    return null;
  }

  return (
    <div className="pagination">
      <span>
        Page {page} of {totalPages} · {totalCount} matching tasks
      </span>

      <div className="pagination-buttons">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1 || isLoading}
        >
          Previous
        </button>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages || isLoading}
        >
          Next
        </button>
      </div>
    </div>
  );
}
