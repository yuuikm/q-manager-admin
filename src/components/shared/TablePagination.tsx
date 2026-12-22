import type { FC } from 'react';

export interface PaginationData {
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
}

const getPageNumbers = (current: number, last: number): (number | 'gap')[] => {
  const pages: (number | 'gap')[] = [];
  for (let page = 1; page <= last; page++) {
    if (page === 1 || page === last || (page >= current - 1 && page <= current + 1)) {
      pages.push(page);
    } else if (pages[pages.length - 1] !== 'gap') {
      pages.push('gap');
    }
  }
  return pages;
};

interface TablePaginationProps {
  pagination: PaginationData;
  onPageChange: (page: number) => void;
}

const TablePagination: FC<TablePaginationProps> = ({ pagination, onPageChange }) => {
  if (pagination.last_page <= 1) return null;

  return (
    <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-gray-500">
        {(pagination.current_page - 1) * pagination.per_page + 1}–
        {Math.min(pagination.current_page * pagination.per_page, pagination.total)} из{' '}
        <span className="font-semibold text-gray-700">{pagination.total}</span>
      </p>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(pagination.current_page - 1)}
          disabled={pagination.current_page === 1}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          aria-label="Предыдущая страница"
        >
          <span className="material-symbols-outlined text-[18px]">chevron_left</span>
        </button>
        {getPageNumbers(pagination.current_page, pagination.last_page).map((page, idx) =>
          page === 'gap' ? (
            <span key={`gap-${idx}`} className="px-1.5 text-sm text-gray-400">…</span>
          ) : (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              className={`h-8 min-w-8 rounded-lg px-2 text-sm font-semibold transition-colors ${
                pagination.current_page === page
                  ? 'bg-brand-700 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {page}
            </button>
          ),
        )}
        <button
          type="button"
          onClick={() => onPageChange(pagination.current_page + 1)}
          disabled={pagination.current_page === pagination.last_page}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          aria-label="Следующая страница"
        >
          <span className="material-symbols-outlined text-[18px]">chevron_right</span>
        </button>
      </div>
    </div>
  );
};

export default TablePagination;
