"use server";

import type {
  AcompanhamentoPastoralDto,
  CreateAcompanhamentoPastoralDto,
} from "@/modules/celulas/application/dtos";
import { AcompanhamentoPastoralService } from "@/modules/celulas/application/acompanhamento-pastoral.service";
import { AcompanhamentoPastoralRepository } from "@/modules/celulas/infra/acompanhamento-pastoral.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { SECRETARIA_ROLES } from "@/modules/controleacesso/domain/types";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { createClient } from "@/shared/supabase/server";
import { revalidatePath } from "next/cache";

async function getAcompanhamentoService(): Promise<AcompanhamentoPastoralService> {
  const supabase = await createClient();
  return new AcompanhamentoPastoralService(
    new AcompanhamentoPastoralRepository(supabase),
    new MembrosCelulaRepository(supabase),
  );
}

async function getAutorizacaoService(): Promise<AutorizacaoService> {
  const supabase = await createClient();
  return new AutorizacaoService(
    new UserProfileRepository(supabase),
    new UsuarioRepository(supabase),
    new MembrosCelulaRepository(supabase),
  );
}

async function getAuthenticatedUser(): Promise<{ userId: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Usuário não autenticado.");
  }

  return { userId: user.id };
}

async function resolverAcessoAcompanhamento(
  celulaIdInformada?: number,
): Promise<{ celulaId: number; permitirLider: boolean }> {
  const { userId } = await getAuthenticatedUser();
  const supabase = await createClient();
  const profiles = await new UserProfileRepository(supabase).findProfiles(
    userId,
  );
  const ehSecretaria = SECRETARIA_ROLES.some((perfil) =>
    profiles.includes(perfil),
  );

  if (ehSecretaria) {
    const celulaId = Number(celulaIdInformada);
    if (!Number.isInteger(celulaId) || celulaId <= 0) {
      throw new Error("Informe a célula para consultar o acompanhamento.");
    }
    return { celulaId, permitirLider: true };
  }

  const autorizacao = await getAutorizacaoService();
  const celulaId = await autorizacao.exigirLiderancaCelula(userId);
  return { celulaId, permitirLider: false };
}

export async function listAcompanhamentosDoMembro(
  membroId: number,
  celulaId?: number,
): Promise<AcompanhamentoPastoralDto[]> {
  const acesso = await resolverAcessoAcompanhamento(celulaId);
  const service = await getAcompanhamentoService();
  return service.list(Number(membroId), acesso.celulaId, {
    permitirLider: acesso.permitirLider,
  });
}

export async function createAcompanhamentoDoMembro(
  dto: CreateAcompanhamentoPastoralDto,
  celulaId?: number,
): Promise<AcompanhamentoPastoralDto> {
  const acesso = await resolverAcessoAcompanhamento(celulaId);
  const service = await getAcompanhamentoService();
  const criado = await service.create(
    { ...dto, membroId: Number(dto.membroId) },
    acesso.celulaId,
    { permitirLider: acesso.permitirLider },
  );

  revalidatePath("/membros");
  revalidatePath("/dashboard");
  revalidatePath("/agenda");
  if (acesso.permitirLider) {
    revalidatePath("/secretaria/celulas");
    revalidatePath(`/secretaria/celulas/${acesso.celulaId}`);
  }

  return criado;
}
