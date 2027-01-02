// Oráculo: secretaria [Grupos] Prevenção de ciclos; [Grupos] Tipos e ordem dos grupos.
import { describe, expect, it } from "vitest";
import type { Grupo } from "@/modules/celulas/domain/grupo";
import {
  listarDescendentes,
  montarArvoreGrupos,
  validarPosicaoGrupo,
} from "@/modules/celulas/domain/hierarquia-grupo";
import { TipoGrupo } from "@/modules/celulas/domain/tipo-grupo";

function grupo(id: number, tipo: TipoGrupo, grupoPai: number | null, deletado = false): Grupo {
  return { id, nome: `Grupo ${id}`, tipo, grupoPai, deletado };
}

const CADEIA: readonly Grupo[] = [
  grupo(1, TipoGrupo.SEDE, null),
  grupo(2, TipoGrupo.REDE, 1),
  grupo(3, TipoGrupo.CAMPUS, 2),
  grupo(4, TipoGrupo.DISTRITO, 3),
  grupo(5, TipoGrupo.AREA, 4),
  grupo(6, TipoGrupo.SETOR, 5),
];

describe("validarPosicaoGrupo: ciclos", () => {
  it("recusa o grupo como superior de si mesmo", () => {
    expect(() =>
      validarPosicaoGrupo(CADEIA, { id: 5, tipo: TipoGrupo.AREA, grupoPai: 5 }),
    ).toThrow("formaria um ciclo");
  });

  it("recusa um descendente direto como superior", () => {
    expect(() =>
      validarPosicaoGrupo(CADEIA, { id: 5, tipo: TipoGrupo.AREA, grupoPai: 6 }),
    ).toThrow("formaria um ciclo");
  });

  it("recusa um descendente indireto como superior", () => {
    expect(() =>
      validarPosicaoGrupo(CADEIA, { id: 2, tipo: TipoGrupo.REDE, grupoPai: 6 }),
    ).toThrow("formaria um ciclo");
  });

  it("não entra em laço com superiores já cíclicos", () => {
    const ciclicos = [grupo(10, TipoGrupo.AREA, 11), grupo(11, TipoGrupo.AREA, 10)];

    expect(() =>
      validarPosicaoGrupo(ciclicos, { tipo: TipoGrupo.SETOR, grupoPai: 10 }),
    ).toThrow("formaria um ciclo");
  });
});

describe("validarPosicaoGrupo: tipos e ordem", () => {
  it.each(CADEIA.map((g) => [g.tipo, g.grupoPai] as const))(
    "aceita criar %s sob o superior imediato",
    (tipo, grupoPai) => {
      expect(() => validarPosicaoGrupo(CADEIA, { tipo, grupoPai })).not.toThrow();
    },
  );

  it("recusa Sede com superior", () => {
    expect(() => validarPosicaoGrupo(CADEIA, { tipo: TipoGrupo.SEDE, grupoPai: 1 })).toThrow(
      "Uma Sede não pode ter grupo superior.",
    );
  });

  it.each([
    [TipoGrupo.SETOR, "Área"],
    [TipoGrupo.REDE, "Sede"],
  ])("recusa %s sem superior", (tipo, rotulo) => {
    expect(() => validarPosicaoGrupo(CADEIA, { tipo, grupoPai: null })).toThrow(
      `Informe um grupo superior do tipo ${rotulo}.`,
    );
  });

  it("recusa nível pulado e informa o tipo exigido", () => {
    expect(() => validarPosicaoGrupo(CADEIA, { tipo: TipoGrupo.SETOR, grupoPai: 2 })).toThrow(
      "O grupo superior deve ser do tipo Área.",
    );
  });

  it("recusa superior inexistente", () => {
    expect(() => validarPosicaoGrupo(CADEIA, { tipo: TipoGrupo.SETOR, grupoPai: 999 })).toThrow(
      "não existe ou foi excluído",
    );
  });

  it("recusa superior excluído", () => {
    const grupos = [...CADEIA, grupo(20, TipoGrupo.AREA, 4, true)];

    expect(() => validarPosicaoGrupo(grupos, { tipo: TipoGrupo.SETOR, grupoPai: 20 })).toThrow(
      "não existe ou foi excluído",
    );
  });

  it("recusa mudar o tipo de grupo com subgrupos", () => {
    const comOutraArea = [...CADEIA, grupo(7, TipoGrupo.AREA, 4)];

    expect(() =>
      validarPosicaoGrupo(comOutraArea, { id: 5, tipo: TipoGrupo.SETOR, grupoPai: 7 }),
    ).toThrow("Um grupo com subgrupos não pode mudar de tipo.");
  });

  it("permite mudar o tipo quando só há subgrupos excluídos", () => {
    const grupos = [
      grupo(4, TipoGrupo.DISTRITO, null),
      grupo(5, TipoGrupo.AREA, 4),
      grupo(6, TipoGrupo.SETOR, 5, true),
      grupo(7, TipoGrupo.AREA, 4),
    ];

    expect(() =>
      validarPosicaoGrupo(grupos, { id: 5, tipo: TipoGrupo.SETOR, grupoPai: 7 }),
    ).not.toThrow();
  });
});

describe("listarDescendentes e montarArvoreGrupos", () => {
  it("lista descendentes diretos e indiretos sem os excluídos", () => {
    const grupos = [...CADEIA, grupo(8, TipoGrupo.SETOR, 5, true)];

    expect(listarDescendentes(grupos, 4).map((g) => g.id)).toEqual([5, 6]);
  });

  it("separa células sem grupo ou de grupo excluído", () => {
    const grupos = [grupo(1, TipoGrupo.SEDE, null), grupo(2, TipoGrupo.REDE, 1, true)];
    const celulas = [
      { id: 100, grupoId: 1 },
      { id: 101, grupoId: 2 },
      { id: 102, grupoId: null },
    ];

    const { sedes, celulasSemGrupo } = montarArvoreGrupos(grupos, celulas);

    expect(sedes.map((s) => [s.id, s.celulas.map((c) => c.id)])).toEqual([[1, [100]]]);
    expect(celulasSemGrupo.map((c) => c.id)).toEqual([101, 102]);
  });

  it("mantém visíveis, uma vez cada, grupos com ciclo legado", () => {
    const ciclicos = [grupo(10, TipoGrupo.AREA, 11), grupo(11, TipoGrupo.AREA, 10)];

    const { sedes } = montarArvoreGrupos(ciclicos, []);

    expect(sedes.map((s) => s.id)).toEqual([10]);
    expect(sedes[0].subgrupos.map((s) => s.id)).toEqual([11]);
    expect(sedes[0].subgrupos[0].subgrupos).toEqual([]);
  });
});
