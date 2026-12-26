"use client";

import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import {
  DESCRIPTION_MAX_LENGTH,
  PRIORITY_LABELS,
  TITLE_MAX_LENGTH,
  type Task,
  type TaskPriority,
} from "@/types/task";

export interface TaskFormValues {
  title: string;
  description: string;
  priority: TaskPriority;
  due_date: string | null;
}

interface TaskFormSheetProps {
  open: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<void>;
}

const PRIORITY_OPTIONS: TaskPriority[] = ["low", "medium", "high"];

export function TaskFormSheet({
  open,
  editingTask,
  onClose,
  onSubmit,
}: TaskFormSheetProps) {
  const titleId = useId();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
      setDueDate(editingTask.due_date ?? "");
    } else {
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate("");
    }
    setError(null);
    setSubmitting(false);
  }, [open, editingTask]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length === 0) {
      setError("Informe um título para a tarefa.");
      return;
    }
    if (trimmedTitle.length > TITLE_MAX_LENGTH) {
      setError(`O título deve ter no máximo ${TITLE_MAX_LENGTH} caracteres.`);
      return;
    }
    if (trimmedDescription.length > DESCRIPTION_MAX_LENGTH) {
      setError(
        `A descrição deve ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`,
      );
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        title: trimmedTitle,
        description: trimmedDescription,
        priority,
        due_date: dueDate.length > 0 ? dueDate : null,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível salvar a tarefa.",
      );
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="safe-pb-sheet max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-zinc-200 bg-white sm:max-w-lg sm:rounded-2xl dark:border-zinc-800 dark:bg-zinc-900">
        <div className="sticky top-0 flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
          <h2
            id={titleId}
            className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
          >
            {editingTask ? "Editar tarefa" : "Nova tarefa"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Fechar"
            className="flex h-[44px] w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-4 pt-4">
          {error ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300"
            >
              {error}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="task-title"
                className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                Título <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                {title.length}/{TITLE_MAX_LENGTH}
              </span>
            </div>
            <input
              id="task-title"
              type="text"
              required
              autoFocus
              maxLength={TITLE_MAX_LENGTH}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Pagar conta de luz"
              className="min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3 text-base text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-300 dark:focus:ring-zinc-100/15"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="task-description"
                className="text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                Descrição
              </label>
              <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                {description.length}/{DESCRIPTION_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              maxLength={DESCRIPTION_MAX_LENGTH}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes opcionais"
              className="w-full resize-none rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-base text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-300 dark:focus:ring-zinc-100/15"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Prioridade
              </span>
              <div
                className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800/80"
                role="group"
                aria-label="Selecionar prioridade"
              >
                {PRIORITY_OPTIONS.map((option) => {
                  const active = priority === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setPriority(option)}
                      aria-pressed={active}
                      className={`min-h-[40px] flex-1 rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100 ${
                        active
                          ? "bg-white text-zinc-900 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:text-zinc-100 dark:ring-zinc-700"
                          : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                      }`}
                    >
                      {PRIORITY_LABELS[option]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="task-due-date"
                className="block text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                Vencimento
              </label>
              <input
                id="task-due-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-zinc-300 bg-white px-3 text-base text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-300 dark:focus:ring-zinc-100/15"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="min-h-[44px] flex-1 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] flex-1 rounded-lg bg-zinc-900 px-4 text-sm font-medium text-zinc-50 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:focus-visible:ring-zinc-100 dark:focus-visible:ring-offset-zinc-900"
            >
              {submitting
                ? "Salvando..."
                : editingTask
                  ? "Salvar alterações"
                  : "Criar tarefa"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
