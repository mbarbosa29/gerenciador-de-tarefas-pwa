export type TaskPriority = "low" | "medium" | "high";

export type TaskStatusFilter = "all" | "pending" | "completed";

export type TaskPriorityFilter = "all" | TaskPriority;

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  due_date: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: TaskPriority;
  due_date?: string | null;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  due_date?: string | null;
  completed?: boolean;
}

export interface TaskFilters {
  query: string;
  status: TaskStatusFilter;
  priority: TaskPriorityFilter;
}

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export const STATUS_FILTER_LABELS: Record<TaskStatusFilter, string> = {
  all: "Todas",
  pending: "Pendentes",
  completed: "Concluídas",
};

export const PRIORITY_FILTER_LABELS: Record<TaskPriorityFilter, string> = {
  all: "Todas",
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export const TITLE_MAX_LENGTH = 140;
export const DESCRIPTION_MAX_LENGTH = 2000;
