import { describe, expect, it } from "vitest";
import { executarComCompensacao, type EtapaCompensacao } from "@/shared/lib/compensacao";

type Falhas = { executar?: string; desfazer?: string };

function etapa(nome: string, aplicadas: string[], falhas: Falhas = {}): EtapaCompensacao {
  return {
    executar: async () => {
      if (falhas.executar) throw new Error(falhas.executar);
      aplicadas.push(nome);
    },
    desfazer: async () => {
      if (falhas.desfazer) throw new Error(falhas.desfazer);
      aplicadas.splice(aplicadas.indexOf(nome), 1);
    },
  };
}

describe("executarComCompensacao", () => {
  it("mantém todas as etapas quando nada falha", async () => {
    const aplicadas: string[] = [];

    await executarComCompensacao([etapa("a", aplicadas), etapa("b", aplicadas)]);

    expect(aplicadas).toEqual(["a", "b"]);
  });

  it("desfaz na ordem inversa, propaga o erro original e não segue adiante", async () => {
    const ordem: string[] = [];
    const registrar = (nome: string): EtapaCompensacao => ({
      executar: async () => {
        ordem.push(`executar ${nome}`);
      },
      desfazer: async () => {
        ordem.push(`desfazer ${nome}`);
      },
    });
    const erro = new Error("falha simulada");

    const resultado = executarComCompensacao([
      registrar("a"),
      registrar("b"),
      {
        executar: async () => {
          throw erro;
        },
        desfazer: async () => {
          ordem.push("desfazer c");
        },
      },
      registrar("d"),
    ]);

    await expect(resultado).rejects.toBe(erro);
    expect(ordem).toEqual(["executar a", "executar b", "desfazer b", "desfazer a"]);
  });

  it("continua desfazendo e avisa quando uma compensação falha", async () => {
    const aplicadas: string[] = [];

    const resultado = executarComCompensacao([
      etapa("a", aplicadas),
      etapa("b", aplicadas, { desfazer: "sem desfazer" }),
      etapa("c", aplicadas, { executar: "Falha na etapa c." }),
    ]);

    await expect(resultado).rejects.toThrow(
      "A operação ficou incompleta: Falha na etapa c. Não foi possível desfazer todas as etapas anteriores.",
    );
    expect(aplicadas).toEqual(["b"]);
  });
});
