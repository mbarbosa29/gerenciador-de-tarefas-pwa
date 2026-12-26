"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Plus, RefreshCw, X } from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { FilterBar } from "@/components/FilterBar";
import {
  TaskFormSheet,
  type TaskFormValues,
} from "@/components/TaskFormSheet";
import { TaskItem } from "@/components/TaskItem";
import { TaskSkeleton } from "@/components/TaskSkeleton";
import { filterAndSortTasks, sortTasks } from "@/lib/tasks";
import type {
  Task,
  TaskPriorityFilter,
  TaskStatusFilter,
} from "@/types/task";

interface Notice {
  kind: "error" | "info";
  message: string;
  retry?: () => void;
}

async function readErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const json = (await response.json()) as { error?: unknown };
    if (typeof json.error === "string" && json.error.length > 0) {
      return json.error;
    }
  } catch {
    // ignore JSON parse failure
  }
  return fallback;
}

export function TaskApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(() => new Set());

  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>("all");
  const [priorityFilter, setPriorityFilter] =
    useState<TaskPriorityFilter>("all");

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const [notice, setNotice] = useState<Notice | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((next: Notice) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
    setNotice(next);
    if (next.kind === "info") {
      noticeTimerRef.current = window.setTimeout(() => {
        setNotice(null);
      }, 3200);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const setTaskBusy = useCallback((id: string, busy: boolean) => {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch("/api/tasks", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(
          await readErrorMessage(
            response,
            "Não foi possível carregar as tarefas.",
          ),
        );
      }
      const json = (await response.json()) as { data?: Task[] };
      setTasks(sortTasks(json.data ?? []));
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Sem conexão. Verifique sua internet e tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const visibleTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        query: debouncedQuery,
        status: statusFilter,
        priority: priorityFilter,
      }),
    [tasks, debouncedQuery, statusFilter, priorityFilter],
  );

  const pendingCount = useMemo(
    () => tasks.filter((task) => !task.completed).length,
    [tasks],
  );

  const hasActiveFilters =
    searchInput.trim().length > 0 ||
    statusFilter !== "all" ||
    priorityFilter !== "all";

  const clearFilters = useCallback(() => {
    setSearchInput("");
    setDebouncedQuery("");
    setStatusFilter("all");
    setPriorityFilter("all");
  }, []);

  const openCreateForm = useCallback(() => {
    setEditingTask(null);
    setFormOpen(true);
  }, []);

  const openEditForm = useCallback((task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  }, []);

  const handleFormSubmit = useCallback(
    async (values: TaskFormValues) => {
      const now = new Date().toISOString();

      if (editingTask) {
        const targetId = editingTask.id;
        const previousTasks = tasks;
        const optimisticTask: Task = {
          ...editingTask,
          title: values.title,
          description: values.description,
          priority: values.priority,
          due_date: values.due_date,
          updated_at: now,
        };

        setTasks((prev) =>
          sortTasks(prev.map((t) => (t.id === targetId ? optimisticTask : t))),
        );
        setFormOpen(false);
        setEditingTask(null);
        setTaskBusy(targetId, true);

        try {
          const response = await fetch(`/api/tasks/${targetId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });
          if (!response.ok) {
            throw new Error(
              await readErrorMessage(
                response,
                "Não foi possível atualizar a tarefa.",
              ),
            );
          }
          const json = (await response.json()) as { data: Task };
          setTasks((prev) =>
            sortTasks(prev.map((t) => (t.id === targetId ? json.data : t))),
          );
          showNotice({ kind: "info", message: "Tarefa atualizada." });
        } catch (err) {
          setTasks(previousTasks);
          showNotice({
            kind: "error",
            message:
              err instanceof Error
                ? err.message
                : "Falha ao atualizar. Verifique sua conexão.",
            retry: () => {
              setEditingTask(editingTask);
              setFormOpen(true);
            },
          });
        } finally {
          setTaskBusy(targetId, false);
        }
        return;
      }

      const tempId = `temp-${Date.now()}`;
      const optimisticTask: Task = {
        id: tempId,
        title: values.title,
        description: values.description,
        priority: values.priority,
        due_date: values.due_date,
        completed: false,
        created_at: now,
        updated_at: now,
      };

      setTasks((prev) => sortTasks([optimisticTask, ...prev]));
      setFormOpen(false);
      setTaskBusy(tempId, true);

      try {
        const response = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        if (!response.ok) {
          throw new Error(
            await readErrorMessage(
              response,
              "Não foi possível criar a tarefa.",
            ),
          );
        }
        const json = (await response.json()) as { data: Task };
        setTasks((prev) =>
          sortTasks(prev.map((t) => (t.id === tempId ? json.data : t))),
        );
        showNotice({ kind: "info", message: "Tarefa criada." });
      } catch (err) {
        setTasks((prev) => prev.filter((t) => t.id !== tempId));
        showNotice({
          kind: "error",
          message:
            err instanceof Error
              ? err.message
              : "Falha ao criar tarefa. Verifique sua conexão.",
          retry: openCreateForm,
        });
      } finally {
        setTaskBusy(tempId, false);
      }
    },
    [editingTask, openCreateForm, setTaskBusy, showNotice, tasks],
  );

  const handleToggleTask = useCallback(
    async (task: Task) => {
      const nextCompleted = !task.completed;
      const previousTasks = tasks;
      const now = new Date().toISOString();

      setTasks((prev) =>
        sortTasks(
          prev.map((t) =>
            t.id === task.id
              ? { ...t, completed: nextCompleted, updated_at: now }
              : t,
          ),
        ),
      );
      setTaskBusy(task.id, true);

      try {
        const response = await fetch(`/api/tasks/${task.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ completed: nextCompleted }),
        });
        if (!response.ok) {
          throw new Error(
            await readErrorMessage(
              response,
              "Não foi possível atualizar o estado da tarefa.",
            ),
          );
        }
        const json = (await response.json()) as { data: Task };
        setTasks((prev) =>
          sortTasks(prev.map((t) => (t.id === task.id ? json.data : t))),
        );
        showNotice({
          kind: "info",
          message: nextCompleted
            ? "Tarefa concluída."
            : "Tarefa reaberta.",
        });
      } catch (err) {
        setTasks(previousTasks);
        showNotice({
          kind: "error",
          message:
            err instanceof Error
              ? err.message
              : "Falha ao atualizar. Verifique sua conexão.",
          retry: () => void handleToggleTask(task),
        });
      } finally {
        setTaskBusy(task.id, false);
      }
    },
    [setTaskBusy, showNotice, tasks],
  );

  const handleConfirmDelete = useCallback(
    async (task: Task) => {
      setDeletingTask(null);
      const previousTasks = tasks;

      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      setTaskBusy(task.id, true);

      try {
        const response = await fetch(`/api/tasks/${task.id}`, {
          method: "DELETE",
        });
        if (!response.ok) {
          throw new Error(
            await readErrorMessage(
              response,
              "Não foi possível excluir a tarefa.",
            ),
          );
        }
        showNotice({ kind: "info", message: "Tarefa excluída." });
      } catch (err) {
        setTasks(previousTasks);
        showNotice({
          kind: "error",
          message:
            err instanceof Error
              ? err.message
              : "Falha ao excluir. Verifique sua conexão.",
          retry: () => void handleConfirmDelete(task),
        });
      } finally {
        setTaskBusy(task.id, false);
      }
    },
    [setTaskBusy, showNotice, tasks],
  );

  return (
    <div className="min-h-dvh bg-zinc-50 dark:bg-zinc-950">
      <header className="safe-pt sticky top-0 z-30 border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              Tarefas
            </h1>
            <p className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
              {loading
                ? "Carregando..."
                : pendingCount === 0
                  ? "Nenhuma pendente"
                  : pendingCount === 1
                    ? "1 pendente"
                    : `${pendingCount} pendentes`}
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 text-sm font-medium text-zinc-50 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-900"
          >
            <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            <span>Nova</span>
          </button>
        </div>
      </header>

      <main className="safe-pb mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div
          aria-live="polite"
          aria-atomic="true"
          className="sr-only"
        >
          {notice ? notice.message : ""}
        </div>

        {notice ? (
          <div
            role={notice.kind === "error" ? "alert" : "status"}
            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm ${
              notice.kind === "error"
                ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200"
                : "border-zinc-200 bg-white text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            }`}
          >
            <div className="flex min-w-0 items-center gap-2">
              {notice.kind === "error" ? (
                <AlertCircle
                  className="h-4 w-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : null}
              <span className="truncate">{notice.message}</span>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {notice.retry ? (
                <button
                  type="button"
                  onClick={() => {
                    const retryFn = notice.retry;
                    setNotice(null);
                    retryFn?.();
                  }}
                  className="min-h-[36px] rounded-md px-2.5 text-xs font-semibold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
                >
                  Tentar novamente
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dispensar aviso"
                className="flex h-[36px] w-[36px] items-center justify-center rounded-md hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}

        <FilterBar
          searchInput={searchInput}
          onSearchChange={setSearchInput}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          priority={priorityFilter}
          onPriorityChange={setPriorityFilter}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
        />

        {loadError ? (
          <div
            role="alert"
            className="flex flex-col items-center rounded-xl border border-red-200 bg-red-50 px-5 py-8 text-center dark:border-red-900/60 dark:bg-red-950/40"
          >
            <AlertCircle
              className="mb-2.5 h-6 w-6 text-red-600 dark:text-red-400"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-red-800 dark:text-red-200">
              {loadError}
            </p>
            <button
              type="button"
              onClick={() => void loadTasks()}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-red-300 bg-white px-4 text-sm font-medium text-red-800 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 dark:border-red-800 dark:bg-zinc-900 dark:text-red-200 dark:hover:bg-red-950/60 dark:focus-visible:ring-red-400"
            >
              <RefreshCw
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              Tentar novamente
            </button>
          </div>
        ) : loading ? (
          <TaskSkeleton />
        ) : tasks.length === 0 ? (
          <EmptyState variant="no-tasks" onCreate={openCreateForm} />
        ) : visibleTasks.length === 0 ? (
          <EmptyState
            variant="no-results"
            onClearFilters={clearFilters}
          />
        ) : (
          <section aria-label="Lista de tarefas">
            <ul className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
              {visibleTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  isBusy={busyIds.has(task.id)}
                  onToggle={(t) => void handleToggleTask(t)}
                  onEdit={openEditForm}
                  onDelete={setDeletingTask}
                />
              ))}
            </ul>
          </section>
        )}
      </main>

      <TaskFormSheet
        open={formOpen}
        editingTask={editingTask}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDeleteDialog
        task={deletingTask}
        onCancel={() => setDeletingTask(null)}
        onConfirm={(task) => void handleConfirmDelete(task)}
      />
    </div>
  );
}
