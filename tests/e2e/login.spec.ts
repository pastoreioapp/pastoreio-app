import { expect, test } from "@playwright/test";
import { entrarComo } from "./helpers";

test("secretaria entra por e-mail e chega à gestão de células", async ({
  page,
}) => {
  await entrarComo(page, "secretaria", "/secretaria/celulas");
  await expect(page.getByRole("button", { name: "Nova Célula" })).toBeVisible();
});

test("líder entra por e-mail e chega ao dashboard", async ({ page }) => {
  await entrarComo(page, "lider", "/dashboard");
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("membro entra por e-mail e chega ao início", async ({ page }) => {
  await entrarComo(page, "membro", "/inicio");
  await expect(page).toHaveURL(/\/inicio$/);
});
