import type { SupabaseClient } from "@supabase/supabase-js";
import { mensagemErroBanco } from "./erros-banco";
import {
  extrairAcompanhamento,
  toAcompanhamentoPastoralDto,
} from "./acompanhamento-pastoral.mapper";
import type {
  AcompanhamentoPastoralJoinRow,
  AcompanhamentoPastoralPayload,
  AcompanhamentoPastoralRow,
} from "./acompanhamento-pastoral.types";
import type { AcompanhamentoPastoralDto } from "../application/dtos";

const ACOMP_TABLE = "acompanhamento_pastoral_membros";
const ACOMP_PRINCIPAL_TABLE = "acompanhamentos_pastorais";

export class AcompanhamentoPastoralRepository {
    constructor(private readonly supabase: SupabaseClient) {}

    async findUltimaDataPorMembros(membroIds: number[]): Promise<Map<number, string>> {
        if (membroIds.length === 0) return new Map();

        const { data, error } = await this.supabase
            .from(ACOMP_TABLE)
            .select(`membro_id, ${ACOMP_PRINCIPAL_TABLE}(data)`)
            .in("membro_id", membroIds);

        if (error) throw new Error(mensagemErroBanco(error));

        const mapaUltimaData = new Map<number, string>();

        for (const row of data ?? []) {
            const membroId = Number(row.membro_id);
            const acompRaw = row[ACOMP_PRINCIPAL_TABLE];
            const acomp = (Array.isArray(acompRaw) ? acompRaw[0] : acompRaw) as { data: string } | null | undefined;
            if (!acomp?.data) continue;

            const dataExistente = mapaUltimaData.get(membroId);
            if (!dataExistente || acomp.data > dataExistente) {
                mapaUltimaData.set(membroId, acomp.data);
            }
        }

        return mapaUltimaData;
    }

    async findByMembroId(membroId: number): Promise<AcompanhamentoPastoralDto[]> {
        const { data, error } = await this.supabase
            .from(ACOMP_TABLE)
            .select(`${ACOMP_PRINCIPAL_TABLE}!inner (id, data, observacoes, tipo)`)
            .eq("membro_id", membroId);

        if (error) throw new Error(mensagemErroBanco(error));

        const itens = ((data ?? []) as unknown as AcompanhamentoPastoralJoinRow[])
            .map(extrairAcompanhamento)
            .filter((row): row is AcompanhamentoPastoralRow => row != null)
            .map((row) => toAcompanhamentoPastoralDto(row, membroId));

        return itens.sort((a, b) => {
            const porData = b.data.localeCompare(a.data);
            return porData !== 0 ? porData : b.id - a.id;
        });
    }

    async create(
        membroId: number,
        payload: AcompanhamentoPastoralPayload,
    ): Promise<AcompanhamentoPastoralDto> {
        const { data, error } = await this.supabase
            .from(ACOMP_PRINCIPAL_TABLE)
            .insert(payload)
            .select("id, data, observacoes, tipo")
            .single();

        if (error) throw new Error(mensagemErroBanco(error));
        if (!data) throw new Error("Não foi possível registrar o acompanhamento.");

        const acompanhamento = data as AcompanhamentoPastoralRow;

        const { error: vinculoError } = await this.supabase
            .from(ACOMP_TABLE)
            .insert({
                acompanhamento_id: acompanhamento.id,
                membro_id: membroId,
            });

        if (vinculoError) {
            const { error: compensacaoError } = await this.supabase
                .from(ACOMP_PRINCIPAL_TABLE)
                .delete()
                .eq("id", acompanhamento.id);

            if (compensacaoError) {
                throw new Error(
                    "O acompanhamento foi gravado, mas o vínculo com a pessoa falhou. Recarregue a ficha e tente novamente.",
                );
            }

            throw new Error(mensagemErroBanco(vinculoError));
        }

        return toAcompanhamentoPastoralDto(acompanhamento, membroId);
    }
}
