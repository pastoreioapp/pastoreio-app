import type { SupabaseClient } from "@supabase/supabase-js";

const TABLE = "cursos";

export interface CursoVinculoRow {
  id: number;
  nome: string;
}

export class CursoRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findNaoDeletados(): Promise<CursoVinculoRow[]> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select("id, nome")
      .eq("deletado", false)
      .order("nome", { ascending: true });

    if (error) throw new Error(error.message);
    return (data ?? []).map((row) => ({
      id: Number((row as { id: number }).id),
      nome: String((row as { nome: string }).nome),
    }));
  }
}