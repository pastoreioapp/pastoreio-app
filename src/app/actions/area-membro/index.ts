"use server";

import { AreaMembroService } from "@/modules/celulas/application/area-membro.service";
import { CelulaRepository } from "@/modules/celulas/infra/celula.repository";
import { MembrosCelulaRepository } from "@/modules/celulas/infra/membros-celula.repository";
import { AutorizacaoService } from "@/modules/controleacesso/application/autorizacao.service";
import { UserProfileRepository } from "@/modules/controleacesso/infra/user-profile.repository";
import { UsuarioRepository } from "@/modules/controleacesso/infra/usuario.repository";
import { FrequenciaMembroService } from "@/modules/frequencias/application/frequencia-membro.service";
import { FrequenciaMembroRepository } from "@/modules/frequencias/infra/frequencia-membro.repository";
import { InscricaoService } from "@/modules/cursos/application/inscricao.service";
import { InscricaoRepository } from "@/modules/cursos/infra/inscricao.repository";
import { TurmaRepository } from "@/modules/cursos/infra/turma.repository";
import { TurmaService } from "@/modules/cursos/application/turma.service";
import { TrajetoriaRepository } from "@/modules/trajetoria/infra/trajetoria.repository";
import { TrajetoriaService } from "@/modules/trajetoria/application/trajetoria.service";
import { createClient } from "@/shared/supabase/server";
import type { TrajetoriaDoMembroDto } from "@/modules/trajetoria/application/dtos";
import type { FrequenciaDoMembroDto } from "@/modules/frequencias/application/dtos";
import type {
  CelulaMinhaCelulaDto,
  CursosMembroDto,
} from "@/modules/celulas/application/area-membro.service";

async function getAutorizacao(): Promise<{
  autorizacao: AutorizacaoService;
  userId: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Usuário não autenticado.");
  }
  return {
    userId: user.id,
    autorizacao: new AutorizacaoService(
      new UserProfileRepository(supabase),
      new UsuarioRepository(supabase),
      new MembrosCelulaRepository(supabase),
    ),
  };
}

async function getAreaMembroService(): Promise<AreaMembroService> {
  const supabase = await createClient();
  const trajetoriaRepo = new TrajetoriaRepository(supabase);
  return new AreaMembroService(
    new MembrosCelulaRepository(supabase),
    new CelulaRepository(supabase),
    new TrajetoriaService(trajetoriaRepo),
    new FrequenciaMembroService(new FrequenciaMembroRepository(supabase)),
    new InscricaoService(
      new InscricaoRepository(supabase),
      new TurmaRepository(supabase),
      new TrajetoriaService(trajetoriaRepo),
    ),
    new TurmaService(new TurmaRepository(supabase)),
  );
}

async function membroIdDaSessao(): Promise<number | null> {
  const { autorizacao, userId } = await getAutorizacao();
  return autorizacao.obterMembroIdDaSessaoMembro(userId);
}

export async function getTrajetoriaMembro(): Promise<TrajetoriaDoMembroDto | null> {
  const membroId = await membroIdDaSessao();
  if (membroId == null) return null;
  const service = await getAreaMembroService();
  return service.getTrajetoria(membroId);
}

export async function getAgendaMembro(): Promise<FrequenciaDoMembroDto[]> {
  const membroId = await membroIdDaSessao();
  if (membroId == null) return [];
  const service = await getAreaMembroService();
  return service.getAgenda(membroId);
}

export async function getCursosMembro(): Promise<CursosMembroDto> {
  const membroId = await membroIdDaSessao();
  const service = await getAreaMembroService();
  if (membroId == null) {
    const supabase = await createClient();
    const catalogo = await new TurmaService(
      new TurmaRepository(supabase),
    ).listAtivosParaCadastro();
    return { inscricoes: [], catalogo };
  }
  return service.getCursos(membroId);
}

export async function getMinhaCelulaMembro(): Promise<CelulaMinhaCelulaDto[]> {
  const membroId = await membroIdDaSessao();
  if (membroId == null) return [];
  const service = await getAreaMembroService();
  return service.getMinhaCelula(membroId);
}

export async function autoinscreverCursoMembro(turmaId: number): Promise<void> {
  const { autorizacao, userId } = await getAutorizacao();
  const membroId = await autorizacao.exigirMembroIdDaSessao(userId);
  const supabase = await createClient();
  const trajetoriaRepo = new TrajetoriaRepository(supabase);
  const inscricao = new InscricaoService(
    new InscricaoRepository(supabase),
    new TurmaRepository(supabase),
    new TrajetoriaService(trajetoriaRepo),
  );
  await inscricao.autoinscrever(membroId, turmaId, userId);
}

export async function retirarInscricaoCursoMembro(
  inscricaoId: number,
): Promise<void> {
  const { autorizacao, userId } = await getAutorizacao();
  const membroId = await autorizacao.exigirMembroIdDaSessao(userId);
  const supabase = await createClient();
  const inscricao = new InscricaoService(new InscricaoRepository(supabase));
  await inscricao.retirarInscricao(membroId, inscricaoId, userId);
}

export async function temMinhaCelulaNaSessao(): Promise<boolean> {
  const membroId = await membroIdDaSessao();
  if (membroId == null) return false;
  const service = await getAreaMembroService();
  return service.temMinhaCelula(membroId);
}