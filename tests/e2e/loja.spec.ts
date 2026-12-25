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
    await expect(link).toHaveAttribute("href", /wa\.me\/5599984452072\?text=/);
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

  test("no detalhe a foto não cobre o título nem os botões", async ({ page }) => {
    await page.goto("/");
    await page
      .getByTestId("product-grid")
      .getByRole("button", { name: /Ver detalhes de/ })
      .first()
      .click();
    const dialog = page.getByRole("dialog").filter({ has: page.getByTestId("consultar-whatsapp") });
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(600);
    const img = await dialog.locator(".modal__media").boundingBox();
    const title = await dialog.getByRole("heading", { level: 2 }).boundingBox();
    const cta = await dialog.getByTestId("consultar-whatsapp").boundingBox();
    if (!img || !title || !cta) throw new Error("elementos do detalhe não encontrados");
    const overlaps = (a: typeof img, b: typeof img) =>
      a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
    expect(overlaps(img, title)).toBe(false);
    expect(overlaps(img, cta)).toBe(false);
  });

  test("provador: página própria e WASM do MediaPipe servido pelo site", async ({ page, request }) => {
    await page.goto("/provador?peca=sarmanho-colar-coracao");
    await expect(page.getByText("Provador virtual")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Colar Coração Cravejado" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Abrir câmera" })).toBeVisible();
    const wasm = await request.head("/mediapipe/wasm/vision_wasm_internal.wasm");
    expect(wasm.ok()).toBe(true);
    const recorte = await request.head("/provador/sarmanho-colar-coracao.webp");
    expect(recorte.ok()).toBe(true);
  });

  test("vídeo da Coleção Sarmanho em destaque logo após a abertura", async ({ page, request }) => {
    await page.goto("/");
    const film = page.getByTestId("sarmanho-film");
    await expect(film.getByRole("heading", { name: "Sarmanho Joias" })).toBeVisible();
    await expect(film.getByText("Peças originais da marca")).toBeVisible();
    await film.getByRole("link", { name: "Ver Coleção Sarmanho" }).click();
    await expect(page).toHaveURL(/#sarmanho$/);
    for (const f of ["/video/sarmanho-vitrine.mp4", "/video/sarmanho-vitrine-640.mp4", "/video/sarmanho-vitrine-poster.webp"]) {
      const r = await request.head(f);
      expect(r.ok()).toBe(true);
    }
  });
});
