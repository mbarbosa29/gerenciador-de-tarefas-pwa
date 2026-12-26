import {
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  type CreateTaskInput,
  type TaskPriority,
  type UpdateTaskInput,
} from "@/types/task";
import { isValidIsoDate } from "@/lib/dates";

const VALID_PRIORITIES: readonly TaskPriority[] = ["low", "medium", "high"];
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPriority(value: unknown): value is TaskPriority {
  return (
    typeof value === "string" &&
    VALID_PRIORITIES.includes(value as TaskPriority)
  );
}

export function isValidUuid(id: string): boolean {
  return UUID_RE.test(id);
}

export function validateCreateTask(
  payload: unknown,
): ValidationResult<Required<Pick<CreateTaskInput, "title" | "description" | "priority">> & { due_date: string | null }> {
  if (!isRecord(payload)) {
    return { ok: false, error: "Dados da tarefa inválidos." };
  }

  if (typeof payload.title !== "string") {
    return { ok: false, error: "Informe um título para a tarefa." };
  }

  const title = payload.title.trim();
  if (title.length === 0) {
    return { ok: false, error: "O título não pode ficar vazio." };
  }
  if (title.length > TITLE_MAX_LENGTH) {
    return {
      ok: false,
      error: `O título deve ter no máximo ${TITLE_MAX_LENGTH} caracteres.`,
    };
  }

  let description = "";
  if (payload.description !== undefined && payload.description !== null) {
    if (typeof payload.description !== "string") {
      return { ok: false, error: "Descrição inválida." };
    }
    description = payload.description.trim();
    if (description.length > DESCRIPTION_MAX_LENGTH) {
      return {
        ok: false,
        error: `A descrição deve ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`,
      };
    }
  }

  let priority: TaskPriority = "medium";
  if (payload.priority !== undefined && payload.priority !== null) {
    if (!isPriority(payload.priority)) {
      return { ok: false, error: "Prioridade inválida." };
    }
    priority = payload.priority;
  }

  let due_date: string | null = null;
  if (payload.due_date !== undefined && payload.due_date !== null && payload.due_date !== "") {
    if (typeof payload.due_date !== "string" || !isValidIsoDate(payload.due_date)) {
      return { ok: false, error: "Data de vencimento inválida." };
    }
    due_date = payload.due_date;
  }

  return {
    ok: true,
    data: { title, description, priority, due_date },
  };
}

export function validateUpdateTask(
  payload: unknown,
): ValidationResult<UpdateTaskInput> {
  if (!isRecord(payload)) {
    return { ok: false, error: "Dados de atualização inválidos." };
  }

  const updates: UpdateTaskInput = {};

  if ("title" in payload) {
    if (typeof payload.title !== "string") {
      return { ok: false, error: "Título inválido." };
    }
    const title = payload.title.trim();
    if (title.length === 0) {
      return { ok: false, error: "O título não pode ficar vazio." };
    }
    if (title.length > TITLE_MAX_LENGTH) {
      return {
        ok: false,
        error: `O título deve ter no máximo ${TITLE_MAX_LENGTH} caracteres.`,
      };
    }
    updates.title = title;
  }

  if ("description" in payload) {
    if (payload.description === null) {
      updates.description = "";
    } else if (typeof payload.description !== "string") {
      return { ok: false, error: "Descrição inválida." };
    } else {
      const description = payload.description.trim();
      if (description.length > DESCRIPTION_MAX_LENGTH) {
        return {
          ok: false,
          error: `A descrição deve ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`,
        };
      }
      updates.description = description;
    }
  }

  if ("priority" in payload) {
    if (!isPriority(payload.priority)) {
      return { ok: false, error: "Prioridade inválida." };
    }
    updates.priority = payload.priority;
  }

  if ("due_date" in payload) {
    if (payload.due_date === null || payload.due_date === "") {
      updates.due_date = null;
    } else if (
      typeof payload.due_date !== "string" ||
      !isValidIsoDate(payload.due_date)
    ) {
      return { ok: false, error: "Data de vencimento inválida." };
    } else {
      updates.due_date = payload.due_date;
    }
  }

  if ("completed" in payload) {
    if (typeof payload.completed !== "boolean") {
      return { ok: false, error: "Estado de conclusão inválido." };
    }
    updates.completed = payload.completed;
  }

  if (Object.keys(updates).length === 0) {
    return { ok: false, error: "Nenhum campo válido para atualizar." };
  }

  return { ok: true, data: updates };
}
