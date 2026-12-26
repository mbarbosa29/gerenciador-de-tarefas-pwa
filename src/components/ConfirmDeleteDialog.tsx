"use client";

import { useEffect, useId } from "react";
import type { Task } from "@/types/task";

interface ConfirmDeleteDialogProps {
  task: Task | null;
  onCancel: () => void;
  onConfirm: (task: Task) => void;
}

export function ConfirmDeleteDialog({
  task,
  onCancel,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!task) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [task, onCancel]);

  if (!task) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 sm:items-center sm:p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div className="safe-pb-sheet w-full rounded-t-2xl border border-zinc-200 bg-white px-4 pt-5 sm:max-w-sm sm:rounded-2xl sm:px-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2
          id={titleId}
          className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
        >
          Excluir tarefa?
        </h2>
        <p className="mt-1.5 break-words text-sm text-zinc-600 dark:text-zinc-400">
          “{task.title}” será removida permanentemente.
        </p>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] flex-1 rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:ring-zinc-100"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirm(task)}
            className="min-h-[44px] flex-1 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 dark:bg-red-600 dark:hover:bg-red-500 dark:focus-visible:ring-red-400 dark:focus-visible:ring-offset-zinc-900"
          >
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}
