import type { Task, TaskFilters } from "@/types/task";

export function sortTasks(tasks: readonly Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    // 1. Pendentes antes de concluídas
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    // 2. Entre concluídas: atualização mais recente primeiro
    if (a.completed && b.completed) {
      return b.updated_at.localeCompare(a.updated_at);
    }

    // 3. Entre pendentes: vencimento mais próximo primeiro (NULLS LAST)
    if (a.due_date !== b.due_date) {
      if (a.due_date === null) return 1;
      if (b.due_date === null) return -1;
      return a.due_date.localeCompare(b.due_date);
    }

    // 4. Desempate: criação mais recente primeiro
    return b.created_at.localeCompare(a.created_at);
  });
}

export function filterAndSortTasks(
  tasks: readonly Task[],
  filters: TaskFilters,
): Task[] {
  const normalizedQuery = filters.query.trim().toLocaleLowerCase("pt-BR");

  const filtered = tasks.filter((task) => {
    if (filters.status === "pending" && task.completed) return false;
    if (filters.status === "completed" && !task.completed) return false;
    if (filters.priority !== "all" && task.priority !== filters.priority) {
      return false;
    }
    if (
      normalizedQuery.length > 0 &&
      !task.title.toLocaleLowerCase("pt-BR").includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  return sortTasks(filtered);
}
