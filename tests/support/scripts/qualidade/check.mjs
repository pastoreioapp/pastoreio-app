import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { executarNode, executarNpm, imprimirFalha, rodarPassos } from "./executar.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const ambiente = path.join(
  raiz,
  "tests",
  "support",
  "scripts",
  "testes",
  "ambiente.mjs",
);

rodarPassos([
  { nome: "check:fast", executar: () => executarNpm("check:fast") },
]);

if (!existsSync(ambiente)) {
  console.error(
    "Ambiente descartável ainda não está disponível. Conclua a suíte de integração antes de npm run check.",
  );
  process.exit(1);
}

const subir = executarNode(ambiente, ["up"]);
if (!subir.ok) {
  imprimirFalha("ambiente:up", subir);
  process.exit(subir.status);
}
console.log("ambiente:up: ok");

let codigo = 0;
try {
  const etapas = [
    { nome: "test:integration", executar: () => executarNpm("test:integration") },
    {
      nome: "build",
      executar: () =>
        executarNode(
          path.join(raiz, "tests", "support", "scripts", "qualidade", "com-ambiente.mjs"),
          [
            process.platform === "win32" ? "npm.cmd" : "npm",
            "run",
            "build",
          ],
        ),
    },
    { nome: "test:e2e", executar: () => executarNpm("test:e2e") },
  ];

  for (const etapa of etapas) {
    const resultado = etapa.executar();
    if (!resultado.ok) {
      imprimirFalha(etapa.nome, resultado);
      codigo = resultado.status;
      break;
    }
    console.log(`${etapa.nome}: ok`);
  }
} finally {
  const descer = executarNode(ambiente, ["down"]);
  if (!descer.ok) {
    imprimirFalha("ambiente:down", descer);
    if (codigo === 0) codigo = descer.status;
  } else {
    console.log("ambiente:down: ok");
  }
}

if (codigo !== 0) process.exit(codigo);
console.log("check ok");
