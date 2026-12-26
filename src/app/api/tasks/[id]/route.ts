import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { isValidUuid, validateUpdateTask } from "@/lib/validation";

const TASK_COLUMNS =
  "id, title, description, priority, due_date, completed, created_at, updated_at";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Identificador de tarefa inválido." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 },
    );
  }

  const parsed = validateUpdateTask(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("tasks")
      .update(parsed.data)
      .eq("id", id)
      .select(TASK_COLUMNS)
      .maybeSingle();

    if (error) {
      console.error("[PATCH /api/tasks/:id] Supabase error:", error.code);
      return NextResponse.json(
        { error: "Não foi possível atualizar a tarefa." },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Tarefa não encontrada." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error(
      "[PATCH /api/tasks/:id] Unexpected error:",
      err instanceof Error ? err.message : "unknown",
    );
    return NextResponse.json(
      { error: "Serviço indisponível. Verifique a configuração do banco." },
      { status: 503 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  if (!isValidUuid(id)) {
    return NextResponse.json(
      { error: "Identificador de tarefa inválido." },
      { status: 400 },
    );
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error("[DELETE /api/tasks/:id] Supabase error:", error.code);
      return NextResponse.json(
        { error: "Não foi possível excluir a tarefa." },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Tarefa não encontrada." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: { id: data.id } });
  } catch (err) {
    console.error(
      "[DELETE /api/tasks/:id] Unexpected error:",
      err instanceof Error ? err.message : "unknown",
    );
    return NextResponse.json(
      { error: "Serviço indisponível. Verifique a configuração do banco." },
      { status: 503 },
    );
  }
}
