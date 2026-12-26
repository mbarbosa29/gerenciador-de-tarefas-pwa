import { Calendar, Check, Pencil, Trash2 } from "lucide-react";
import { formatDueDatePtBR } from "@/lib/dates";
import { PRIORITY_LABELS, type Task, type TaskPriority } from "@/types/task";

interface TaskItemProps {
  task: Task;
  isBusy: boolean;
  onToggle: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  low: "border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300",
  medium:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-300",
  high: "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300",
};

const PRIORITY_DOTS: Record<TaskPriority, string> = {
  low: "bg-zinc-400 dark:bg-zinc-500",
  medium: "bg-amber-500 dark:bg-amber-400",
  high: "bg-red-500 dark:bg-red-400",
};

export function TaskItem({
  task,
  isBusy,
  onToggle,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const due = formatDueDatePtBR(task.due_date);
  const showOverdue = Boolean(due?.isOverdue && !task.completed);

  return (
    <li
      className={`group flex items-start gap-1 px-2 py-2.5 transition-colors sm:px-3 ${
        task.completed ? "bg-zinc-50/70 dark:bg-zinc-900/60" : "bg-white dark:bg-zinc-900"
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(task)}
        disabled={isBusy}
        aria-label={
          task.completed
            ? `Reabrir tarefa "${task.title}"`
            : `Concluir tarefa "${task.title}"`
        }
        aria-pressed={task.completed}
        className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:opacity-50 dark:focus-visible:ring-zinc-100"
      >
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
            task.completed
              ? "border-zinc-900 bg-zinc-900 text-zinc-50 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
              : "border-zinc-400 bg-white dark:border-zinc-500 dark:bg-zinc-950"
          }`}
        >
          {task.completed ? (
            <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          ) : null}
        </span>
      </button>

      <div className="min-w-0 flex-1 py-2">
        <p
          className={`break-words text-[15px] font-medium leading-snug ${
            task.completed
              ? "text-zinc-500 line-through dark:text-zinc-500"
              : "text-zinc-900 dark:text-zinc-100"
          }`}
        >
          {task.title}
        </p>

        {task.description.length > 0 ? (
          <p
            className={`mt-1 line-clamp-2 break-words text-sm leading-relaxed ${
              task.completed
                ? "text-zinc-400 dark:text-zinc-500"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            {task.description}
          </p>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[task.priority]}`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOTS[task.priority]}`}
              aria-hidden="true"
            />
            {PRIORITY_LABELS[task.priority]}
          </span>

          {due ? (
            <span
              className={`inline-flex items-center gap-1 text-xs tabular-nums ${
                showOverdue
                  ? "font-medium text-red-700 dark:text-red-400"
                  : due.isToday && !task.completed
                    ? "font-medium text-zinc-900 dark:text-zinc-100"
                    : "text-zinc-500 dark:text-zinc-400"
              }`}
            >
              <Calendar
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              {showOverdue ? `Atrasada · ${due.label}` : due.label}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={() => onEdit(task)}
          disabled={isBusy}
          aria-label={`Editar tarefa "${task.title}"`}
          className="flex h-[44px] w-[44px] items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:focus-visible:ring-zinc-100"
        >
          <Pencil className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onDelete(task)}
          disabled={isBusy}
          aria-label={`Excluir tarefa "${task.title}"`}
          className="flex h-[44px] w-[44px] items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 disabled:opacity-50 dark:text-zinc-400 dark:hover:bg-red-950/50 dark:hover:text-red-400 dark:focus-visible:ring-red-400"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
