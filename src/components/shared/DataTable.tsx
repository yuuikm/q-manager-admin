import { ReactNode, useState, useEffect, useRef } from "react";
import Button from "./Button";
import TablePagination from "./TablePagination";

export interface TableColumn<T = unknown> {
  key: string;
  label: string;
  render?: (item: T) => ReactNode;
}

export interface TableAction<T = unknown> {
  key: string;
  label: string;
  icon?: string;
  onClick?: (item: T) => void;
  render?: (item: T) => ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'warning' | 'success';
}

export type { PaginationData } from "./TablePagination";
import type { PaginationData } from "./TablePagination";

export interface DataTableProps<T = unknown> {
  title: string;
  description: string;
  data: T[];
  columns: TableColumn<T>[];
  actions: TableAction<T>[];
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  emptyDescription?: string;
  totalCount?: number;
  headerActions?: ReactNode;
  pagination?: PaginationData;
  onPageChange?: (page: number) => void;
  onSearch?: (value: string) => void;
  onFilterChange?: (filters: Record<string, string | number | boolean | null | undefined>) => void;
  initialSearchValue?: string;
  showFilters?: boolean;
  authors?: { id: number; name: string }[];
}

const actionVariantClasses = {
  primary: 'text-gray-500 hover:text-brand-700 hover:bg-brand-50',
  secondary: 'text-gray-500 hover:text-gray-900 hover:bg-gray-100',
  danger: 'text-gray-500 hover:text-red-600 hover:bg-red-50',
  warning: 'text-gray-500 hover:text-amber-700 hover:bg-amber-50',
  success: 'text-gray-500 hover:text-emerald-700 hover:bg-emerald-50',
};

const isMaterialIconName = (icon: string) => /^[a-z_0-9]+$/.test(icon);

const DataTable = <T extends { id?: string | number | null | undefined }>({
  title,
  description,
  data,
  columns,
  actions,
  loading = false,
  error = null,
  emptyMessage = "Данные не найдены",
  emptyDescription = "Создайте первый элемент для начала работы",
  totalCount,
  headerActions,
  pagination,
  onPageChange,
  onSearch,
  onFilterChange,
  showFilters = true,
  authors = [],
  initialSearchValue = "",
}: DataTableProps<T>) => {
  const safeData = Array.isArray(data) ? data : [];

  const [searchValue, setSearchValue] = useState(initialSearchValue);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const isFirstRender = useRef(true);
  const prevSearchRef = useRef(initialSearchValue);

  useEffect(() => {
    if (initialSearchValue !== prevSearchRef.current) {
      setSearchValue(initialSearchValue);
      prevSearchRef.current = initialSearchValue;
    }
  }, [initialSearchValue]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (searchValue === prevSearchRef.current) {
      return;
    }
    const timer = setTimeout(() => {
      prevSearchRef.current = searchValue;
      onSearch?.(searchValue);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchValue, onSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    prevSearchRef.current = searchValue;
    onSearch?.(searchValue);
  };

  const handleFilterClick = () => {
    onFilterChange?.({
      start_date: startDate,
      end_date: endDate,
      author_id: authorId,
    });
  };

  const handleResetFilters = () => {
    setSearchValue("");
    setStartDate("");
    setEndDate("");
    setAuthorId("");
    prevSearchRef.current = "";
    onSearch?.("");
    onFilterChange?.({
      start_date: "",
      end_date: "",
      author_id: "",
    });
  };

  const hasActiveFilters = Boolean(startDate || endDate || authorId);
  const total = totalCount ?? pagination?.total;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">{title}</h2>
            {total !== undefined && (
              <span className="admin-badge bg-gray-100 text-gray-600">{total}</span>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        </div>
        {headerActions && <div className="flex flex-wrap items-center gap-2">{headerActions}</div>}
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs">
        {showFilters && (
          <div className="border-b border-gray-200 p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <form onSubmit={handleSearchSubmit} className="relative flex-1">
                <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-gray-400">
                  search
                </span>
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Поиск по названию"
                  className="w-full border py-2.5 pl-10 pr-3"
                />
              </form>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  icon="tune"
                  onClick={() => setShowAdvanced((open) => !open)}
                  className={showAdvanced || hasActiveFilters ? '!border-brand-200 !bg-brand-50 !text-brand-700' : ''}
                >
                  Фильтры
                </Button>
                {(searchValue || hasActiveFilters) && (
                  <Button variant="secondary" icon="close" onClick={handleResetFilters}>
                    Сбросить
                  </Button>
                )}
              </div>
            </div>

            {showAdvanced && (
              <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl bg-gray-50 p-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="admin-label">С даты</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="admin-label">По дату</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border px-3 py-2"
                  />
                </div>
                <div>
                  <label className="admin-label">Автор</label>
                  <select
                    value={authorId}
                    onChange={(e) => setAuthorId(e.target.value)}
                    className="w-full border px-3 py-2"
                  >
                    <option value="">Все авторы</option>
                    {authors.map((author) => (
                      <option key={author.id} value={author.id}>
                        {author.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <Button variant="primary" icon="check" onClick={handleFilterClick} className="w-full">
                    Применить
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {error ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <span className="material-symbols-outlined">error</span>
            </div>
            <p className="text-sm font-semibold text-gray-900">Не удалось загрузить данные</p>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
          </div>
        ) : loading ? (
          <div className="divide-y divide-gray-100">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex animate-pulse items-center gap-4 px-6 py-4">
                <div className="h-10 w-10 rounded-lg bg-gray-100" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 rounded bg-gray-100" />
                  <div className="h-3 w-1/2 rounded bg-gray-100" />
                </div>
                <div className="h-6 w-20 rounded-full bg-gray-100" />
              </div>
            ))}
          </div>
        ) : safeData.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <span className="material-symbols-outlined">inbox</span>
            </div>
            <p className="text-sm font-semibold text-gray-900">{emptyMessage}</p>
            <p className="mt-1 text-sm text-gray-500">{emptyDescription}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/70">
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-gray-500"
                    >
                      {column.label}
                    </th>
                  ))}
                  {actions.length > 0 && (
                    <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Действия
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {safeData.map((item, index) => (
                  <tr key={item.id || index} className="align-top transition-colors hover:bg-gray-50/60">
                    {columns.map((column) => (
                      <td key={column.key} className="px-5 py-4 text-sm text-gray-700">
                        {column.render
                          ? column.render(item)
                          : String((item as Record<string, unknown>)[column.key] ?? '')}
                      </td>
                    ))}
                    {actions.length > 0 && (
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-0.5">
                          {actions.map((action) =>
                            action.render ? (
                              <div key={action.key}>{action.render(item)}</div>
                            ) : (
                              <button
                                key={action.key}
                                type="button"
                                onClick={() => action.onClick?.(item)}
                                className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-sm font-medium transition-colors ${actionVariantClasses[action.variant ?? 'primary']} ${action.className || ''}`}
                                title={action.label}
                              >
                                {action.icon ? (
                                  isMaterialIconName(action.icon) ? (
                                    <span className="material-symbols-outlined text-[18px]">{action.icon}</span>
                                  ) : (
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={action.icon} />
                                    </svg>
                                  )
                                ) : (
                                  action.label
                                )}
                              </button>
                            ),
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && <TablePagination pagination={pagination} onPageChange={(page) => onPageChange?.(page)} />}
      </div>
    </div>
  );
};

export default DataTable;
