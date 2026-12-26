import { NextResponse } from "next/server";
import { getSupabaseClient } from "@/lib/supabase";
import { validateCreateTask } from "@/lib/validation";

const TASK_COLUMNS =
  "id, title, description, priority, due_date, completed, created_at, updated_at";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("tasks")
      .select(TASK_COLUMNS)
      .order("completed", { ascending: true })
      .order("due_date", { ascending: true, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[GET /api/tasks] Supabase error:", error.code);
      return NextResponse.json(
        { error: "Não foi possível carregar as tarefas." },
        { status: 500 },
      );
    }

    return NextResponse.json({ data: data ?? [] });
  } catch (err) {
    console.error(
      "[GET /api/tasks] Unexpected error:",
      err instanceof Error ? err.message : "unknown",
    );
    return NextResponse.json(
      { error: "Serviço indisponível. Verifique a configuração do banco." },
      { status: 503 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 },
    );
  }

  const parsed = validateCreateTask(body);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("tasks")
      .insert({
        title: parsed.data.title,
        description: parsed.data.description,
        priority: parsed.data.priority,
        due_date: parsed.data.due_date,
        completed: false,
      })
      .select(TASK_COLUMNS)
      .single();

    if (error || !data) {
      console.error("[POST /api/tasks] Supabase error:", error?.code);
      return NextResponse.json(
        { error: "Não foi possível criar a tarefa." },
        { status: 500 },
      );
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (err) {
    console.error(
      "[POST /api/tasks] Unexpected error:",
      err instanceof Error ? err.message : "unknown",
    );
    return NextResponse.json(
      { error: "Serviço indisponível. Verifique a configuração do banco." },
      { status: 503 },
    );
  }
}
