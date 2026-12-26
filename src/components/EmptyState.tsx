import { CheckSquare, Plus, RotateCcw, SearchX } from "lucide-react";

interface EmptyStateProps {
  variant: "no-tasks" | "no-results";
  onCreate?: () => void;
  onClearFilters?: () => void;
}

export function EmptyState({
  variant,
  onCreate,
  onClearFilters,
}: EmptyStateProps) {
  const isNoResults = variant === "no-results";

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
        {isNoResults ? (
          <SearchX className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <CheckSquare
            className="h-5 w-5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
      </div>

      <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
        {isNoResults
          ? "Nenhuma tarefa encontrada"
          : "Sua lista está vazia"}
      </h2>

      <p className="mt-1 max-w-xs text-sm text-zinc-600 dark:text-zinc-400">
        {isNoResults
          ? "Nenhum item corresponde à busca ou aos filtros atuais."
          : "Adicione a primeira tarefa para começar a organizar seu dia."}
      </p>

      {isNoResults && onClearFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Limpar filtros
        </button>
      ) : null}

      {!isNoResults && onCreate ? (
        <button
          type="button"
          onClick={onCreate}
          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-zinc-50 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-950"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Nova tarefa
        </button>
      ) : null}
    </div>
  );
}
