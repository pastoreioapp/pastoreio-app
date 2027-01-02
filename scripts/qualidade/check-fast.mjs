import { executarNpm, rodarPassos } from "./executar.mjs";

rodarPassos([
  { nome: "lint", executar: () => executarNpm("lint") },
  { nome: "typecheck", executar: () => executarNpm("typecheck") },
  { nome: "test:unit", executar: () => executarNpm("test:unit") },
  { nome: "check:specs", executar: () => executarNpm("check:specs") },
]);

console.log("check:fast ok");
