import { expect, test } from "@playwright/test";

test.describe("Loja Avlys Gold Jóias", () => {
  test("carrega a página com hero, catálogo e SEO", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/Avlys Gold Jóias/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("chave de ouro");
    await expect(
      page
        .getByTestId("product-grid")
        .getByRole("button", { name: /Ver detalhes de/ })
        .first(),
    ).toBeVisible();
  });

  test("filtra, adiciona à sacola e finaliza no WhatsApp", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: /Brincos/ }).click();
    const firstAdd = page.getByTestId("product-grid").getByRole("button", { name: "Adicionar à sacola" }).first();
    await firstAdd.click();
    const drawer = page.getByRole("dialog", { name: "Sua sacola" });
    await expect(drawer).toBeVisible();
    const link = drawer.getByTestId("finalizar-whatsapp");
    await expect(link).toHaveAttribute("href", /wa\.me\/5599988361989\?text=/);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(page.getByTestId("open-cart")).toHaveAccessibleName(/1 itens/);
  });

  test("a sacola continua depois de recarregar a página", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("product-grid").getByRole("button", { name: "Adicionar à sacola" }).first().click();
    await page.keyboard.press("Escape");
    await page.reload();
    await expect(page.getByTestId("open-cart")).toHaveAccessibleName(/1 itens/);
  });

  test("detalhe da peça consulta preço no WhatsApp", async ({ page }) => {
    await page.goto("/");
    await page
      .getByTestId("product-grid")
      .getByRole("button", { name: /Ver detalhes de/ })
      .first()
      .click();
    await expect(page.getByTestId("consultar-whatsapp")).toHaveAttribute("href", /wa\.me\//);
  });

  test("respeita movimento reduzido sem quebrar a compra", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("http://localhost:4173/");
    await page.getByTestId("product-grid").getByRole("button", { name: "Adicionar à sacola" }).first().click();
    await expect(page.getByRole("dialog", { name: "Sua sacola" })).toBeVisible();
    await ctx.close();
  });
});
