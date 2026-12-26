import { Search, X } from "lucide-react";
import {
  PRIORITY_FILTER_LABELS,
  STATUS_FILTER_LABELS,
  type TaskPriorityFilter,
  type TaskStatusFilter,
} from "@/types/task";

interface FilterBarProps {
  searchInput: string;
  onSearchChange: (value: string) => void;
  status: TaskStatusFilter;
  onStatusChange: (status: TaskStatusFilter) => void;
  priority: TaskPriorityFilter;
  onPriorityChange: (priority: TaskPriorityFilter) => void;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const STATUS_OPTIONS: TaskStatusFilter[] = ["all", "pending", "completed"];
const PRIORITY_OPTIONS: TaskPriorityFilter[] = ["all", "high", "medium", "low"];

export function FilterBar({
  searchInput,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  hasActiveFilters,
  onClearFilters,
}: FilterBarProps) {
  return (
    <section
      aria-label="Busca e filtros"
      className="space-y-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar por título..."
          aria-label="Buscar tarefas por título"
          className="min-h-[44px] w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-11 text-base text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:bg-zinc-950 dark:focus:ring-zinc-100/15"
        />
        {searchInput.length > 0 ? (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label="Limpar busca"
            className="absolute right-0 top-0 flex h-[44px] w-[44px] items-center justify-center rounded-r-lg text-zinc-500 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
          >
            <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div
          className="flex flex-1 flex-wrap gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/80"
          role="group"
          aria-label="Filtrar por estado"
        >
          {STATUS_OPTIONS.map((option) => {
            const active = status === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onStatusChange(option)}
                aria-pressed={active}
                className={`min-h-[40px] flex-1 whitespace-nowrap rounded-md px-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                  active
                    ? "bg-white text-zinc-900 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:text-zinc-100 dark:ring-zinc-700"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                }`}
              >
                {STATUS_FILTER_LABELS[option]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label
          htmlFor="priority-filter"
          className="shrink-0 text-sm font-medium text-zinc-600 dark:text-zinc-400"
        >
          Prioridade
        </label>
        <select
          id="priority-filter"
          value={priority}
          onChange={(e) =>
            onPriorityChange(e.target.value as TaskPriorityFilter)
          }
          className="min-h-[44px] flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-base text-zinc-900 focus:border-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-100/15"
        >
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {PRIORITY_FILTER_LABELS[option]}
            </option>
          ))}
        </select>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="min-h-[44px] shrink-0 rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100"
          >
            Limpar
          </button>
        ) : null}
      </div>
    </section>
  );
}
