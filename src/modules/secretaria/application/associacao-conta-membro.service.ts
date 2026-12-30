import {
  decidirAssociacaoContaCadastro,
  MENSAGEM_RECUSA_ASSOCIACAO_AMBIGUA,
} from "../domain/associacao-conta-cadastro";
import {
  digitosTelefoneCadastro,
  normalizarEmailCadastro,
} from "../domain/contato-cadastro";
import type { Membro } from "../domain/membro";
import type { CreateMembroDto } from "./dtos";
import type { MembroRepository } from "../infra/membro.repository";
import type { MembroService } from "./membro.service";

export interface DadosContaParaAssociacao {
  userId: string;
  nome?: string | null;
  email?: string | null;
  telefone?: string | null;
}

export class AssociacaoContaMembroService {
  constructor(
    private readonly membroRepository: MembroRepository,
    private readonly membroService: MembroService,
  ) {}

  async associarOuCriarCadastro(
    dados: DadosContaParaAssociacao,
    auditUserId: string,
  ): Promise<Membro> {
    const existente = await this.membroRepository.findByUserId(dados.userId);
    if (existente) {
      return existente;
    }

    const candidatos = await this.membroRepository.findCompativeisAssociacao(
      dados.email,
      dados.telefone,
    );
    const decisao = decidirAssociacaoContaCadastro(
      false,
      candidatos.map((c) => ({ id: c.id, userId: c.userId })),
    );

    if (decisao.tipo === "recusar") {
      throw new Error(MENSAGEM_RECUSA_ASSOCIACAO_AMBIGUA);
    }

    if (decisao.tipo === "ligar") {
      await this.membroRepository.vincularUserId(
        decisao.membroId,
        dados.userId,
        auditUserId,
      );
      const ligado = await this.membroRepository.findById(decisao.membroId);
      if (!ligado) {
        throw new Error("Cadastro vinculado não encontrado.");
      }
      return ligado;
    }

    const dto: CreateMembroDto = {
      userId: dados.userId,
      nome: dados.nome?.trim() || null,
      email: normalizarEmailCadastro(dados.email),
      telefone: digitosTelefoneCadastro(dados.telefone),
      dataNascimento: null,
      endereco: null,
      estadoCivil: null,
      conjuge: null,
      filhos: null,
      discipulador: null,
      discipulando: null,
      ministerio: null,
      ativo: true,
    };

    return this.membroService.create(dto, auditUserId);
  }

  async exigirContatoNaoDuplicado(
    email: string | null | undefined,
    telefone: string | null | undefined,
    ignorarMembroId?: number,
  ): Promise<void> {
    const conflito = await this.membroRepository.findConflitoContatoAtivo(
      email,
      telefone,
      ignorarMembroId,
    );
    if (conflito) {
      throw new Error(
        "Já existe um cadastro ativo com este e-mail ou telefone. Vincule a pessoa já cadastrada em vez de criar um novo cadastro.",
      );
    }
  }
}