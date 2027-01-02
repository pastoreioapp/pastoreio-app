import { expect, test } from "@playwright/test";
import { entrarComo } from "./helpers";

test("membro não abre a Secretaria e vai para não autorizado", async ({
  page,
}) => {
  await entrarComo(page, "membro", "/inicio");
  await page.goto("/secretaria/celulas");
  await expect(page).toHaveURL(/\/nao-autorizado$/);
  await expect(
    page.getByRole("heading", {
      name: "Você não tem permissão para acessar essa página :(",
    }),
  ).toBeVisible();
});
