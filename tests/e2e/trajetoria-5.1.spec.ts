import { expect, test, type Page } from "@playwright/test";
import { entrarComo } from "./helpers";
import { clienteComo, estadoLocal } from "./local";

test.describe.configure({ timeout: 120_000 });

async function criarFase(page: Page, nome: string) {
  await page.getByRole("button", { name: "Nova fase" }).click();
  await page.getByLabel("Nome").fill(nome);
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(page.getByRole("heading", { name: nome })).toBeVisible();
}

async function criarPasso(page: Page, fase: string, nome: string) {
  await page.getByRole("button", { name: `Novo passo em ${fase}` }).click();
  await page.getByLabel("Nome").fill(nome);
  await page.getByRole("button", { name: "Salvar", exact: true }).click();
  await expect(page.getByText(nome, { exact: true })).toBeVisible();
}

async function abrirEdicaoDoMembro(page: Page) {
  await page.goto("/membros");
  await page.getByText("Membro Teste", { exact: true }).click();
  await page.getByRole("button", { name: "Editar" }).click();
  await expect(page.getByRole("heading", { name: "Editar membro" })).toBeVisible();
  await page.getByRole("tab", { name: "Trajetória" }).click();
}

async function limparItensE2e(prefixo: string) {
  const client = await clienteComo("secretaria");
  const estado = estadoLocal();
  const { data: fases, error: erroFases } = await client
    .from("grupos_trajetoria")
    .select("id")
    .eq("trajetoria_id", estado.trajetoria.trajetoriaId)
    .like("nome", `${prefixo}%`);
  if (erroFases) throw new Error(erroFases.message);

  const { data: passos, error: erroPassos } = await client
    .from("passos")
    .select("id")
    .eq("trajetoria_id", estado.trajetoria.trajetoriaId)
    .like("nome", `${prefixo}%`);
  if (erroPassos) throw new Error(erroPassos.message);

  const passoIds = (passos ?? []).map((passo) => Number(passo.id));
  if (passoIds.length > 0) {
    await client.from("membros_passos").delete().in("passo_id", passoIds);
    await client
      .from("passos")
      .update({
        deletado: true,
        atualizado_em: new Date().toISOString(),
        atualizado_por: "fixture-teste",
      })
      .in("id", passoIds);
  }

  const faseIds = (fases ?? []).map((fase) => Number(fase.id));
  if (faseIds.length > 0) {
    await client
      .from("grupos_trajetoria")
      .update({
        deletado: true,
        atualizado_em: new Date().toISOString(),
        atualizado_por: "fixture-teste",
      })
      .in("id", faseIds);
  }
}

test("secretaria e líder preservam conclusões ao mover e excluir passo durante a edição", async ({
  browser,
}) => {
  const prefixo = `E2E51-${Date.now()}`;
  const faseOrigem = `${prefixo} origem`;
  const faseDestino = `${prefixo} destino`;
  const passoConcluido = `${prefixo} concluido`;
  const passoIrmao = `${prefixo} irmao`;

  const contextoSecretaria = await browser.newContext();
  const contextoLider = await browser.newContext();
  const secretaria = await contextoSecretaria.newPage();
  const lider = await contextoLider.newPage();

  try {
    await entrarComo(secretaria, "secretaria", "/secretaria/celulas");
    await secretaria.goto("/secretaria/trajetoria");
    await expect(
      secretaria.getByRole("button", { name: "Nova fase" }),
    ).toBeVisible();

    await criarFase(secretaria, faseOrigem);
    await criarPasso(secretaria, faseOrigem, passoConcluido);
    await criarPasso(secretaria, faseOrigem, passoIrmao);
    await criarFase(secretaria, faseDestino);
    await secretaria.reload();
    await expect(secretaria.getByText(passoConcluido, { exact: true })).toBeVisible();
    await expect(secretaria.getByText(passoIrmao, { exact: true })).toBeVisible();

    await entrarComo(lider, "lider", "/dashboard");
    await abrirEdicaoDoMembro(lider);
    await lider.getByRole("checkbox", { name: passoConcluido }).check();
    await lider.getByRole("button", { name: "Salvar Alterações" }).click();
    await expect(lider.getByText("Membro atualizado com sucesso!")).toBeVisible();

    await lider.reload();
    await lider.getByText("Membro Teste", { exact: true }).click();
    await lider.getByRole("tab", { name: "Trajetória" }).click();
    await expect(lider.getByText(passoConcluido, { exact: true })).toBeVisible();

    await secretaria.getByRole("button", { name: `Editar passo ${passoConcluido}` }).click();
    await secretaria.getByRole("combobox", { name: "Fase" }).click();
    await secretaria.getByRole("option", { name: new RegExp(faseDestino) }).click();
    await secretaria.getByRole("button", { name: "Salvar", exact: true }).click();
    await secretaria.reload();
    await expect(
      secretaria.getByRole("heading", { name: faseDestino }),
    ).toBeVisible();
    await expect(secretaria.getByText(passoConcluido, { exact: true })).toBeVisible();

    await secretaria.getByRole("button", { name: `Excluir fase ${faseOrigem}` }).click();
    await secretaria.getByRole("button", { name: "Excluir", exact: true }).click();
    await secretaria.reload();
    await expect(secretaria.getByRole("heading", { name: faseOrigem })).toHaveCount(0);
    await expect(secretaria.getByText(passoIrmao, { exact: true })).toBeVisible();
    await expect(secretaria.getByRole("heading", { name: "Sem fase" })).toBeVisible();

    await abrirEdicaoDoMembro(lider);
    await expect(
      lider.getByRole("checkbox", { name: passoConcluido }),
    ).toBeChecked();

    await secretaria.getByRole("button", { name: `Excluir passo ${passoConcluido}` }).click();
    await expect(
      secretaria.getByText("1 pessoa concluiu este passo."),
    ).toBeVisible();
    await secretaria.getByRole("button", { name: "Excluir", exact: true }).click();
    await secretaria.reload();
    await expect(secretaria.getByText(passoConcluido, { exact: true })).toHaveCount(0);

    await lider.getByRole("button", { name: "Salvar Alterações" }).click();
    await expect(lider.getByText("Membro atualizado com sucesso!")).toBeVisible();

    const estado = estadoLocal();
    const client = await clienteComo("lider");
    const { data: passos, error } = await client
      .from("passos")
      .select("id, nome, deletado")
      .eq("nome", passoConcluido)
      .maybeSingle();
    if (error) throw new Error(error.message);
    expect(passos?.deletado).toBe(true);

    const { data: conclusoes, error: erroConclusao } = await client
      .from("membros_passos")
      .select("passo_id, data_conclusao")
      .eq("membro_id", estado.contas.membro.membroId)
      .eq("passo_id", Number(passos?.id))
      .maybeSingle();
    if (erroConclusao) throw new Error(erroConclusao.message);
    expect(conclusoes?.data_conclusao).toBeTruthy();

    await lider.reload();
    await lider.getByText("Membro Teste", { exact: true }).click();
    await lider.getByRole("tab", { name: "Trajetória" }).click();
    await expect(lider.getByText(passoConcluido, { exact: true })).toHaveCount(0);
  } finally {
    await contextoSecretaria.close();
    await contextoLider.close();
    await limparItensE2e(prefixo);
  }
});
