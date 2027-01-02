import { expect, type Page } from "@playwright/test";
import { CONTAS, type ChaveConta } from "./local";

export async function entrarComEmail(
  page: Page,
  conta: { email: string; senha: string },
) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Entrar com e-mail" }).click();
  await page.getByLabel("E-mail").fill(conta.email);
  await page.getByRole("textbox", { name: "Senha" }).fill(conta.senha);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
}

export async function entrarComo(
  page: Page,
  chave: ChaveConta,
  destino: string,
) {
  await entrarComEmail(page, CONTAS[chave]);
  await expect(page).toHaveURL(new RegExp(`${destino}$`));
}
