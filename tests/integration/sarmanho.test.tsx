import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../../src/app/App";
import { brandProducts } from "../../src/domain/catalog";

describe("seção Sarmanho (integração)", () => {
  it("mostra as peças da marca, abre o detalhe com galeria e consulta no WhatsApp", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(within(screen.getByRole("navigation", { name: "Principal" })).getByRole("link", { name: "Sarmanho" })).toHaveAttribute(
      "href",
      "#sarmanho",
    );
    const section = screen.getByRole("region", { name: "Coleção Sarmanho" });
    const grid = within(section).getByTestId("brand-sarmanho");
    const pecas = brandProducts("Sarmanho");
    expect(within(grid).getAllByRole("button", { name: /Ver detalhes de/ })).toHaveLength(pecas.length);

    const comGaleria = pecas.find((p) => (p.gallery?.length ?? 0) > 0);
    if (!comGaleria) throw new Error("nenhuma peça Sarmanho com galeria");
    await user.click(within(grid).getByRole("button", { name: `Ver detalhes de ${comGaleria.name}` }));

    const dialog = await screen.findByRole("dialog", { name: comGaleria.name });
    expect(within(dialog).getByText(/Peça original da marca Sarmanho/)).toBeInTheDocument();
    expect(within(dialog).queryByText(/Garantia de/)).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/Ver o post no Instagram/)).not.toBeInTheDocument();

    const fotos = within(dialog).getByRole("group", { name: "Fotos da peça" });
    const segunda = within(fotos).getByRole("button", { name: /Ver foto 2/ });
    await user.click(segunda);
    await waitFor(() => expect(segunda).toHaveAttribute("aria-pressed", "true"));

    const link = within(dialog).getByTestId("consultar-whatsapp");
    expect(decodeURIComponent(link.getAttribute("href") ?? "")).toContain(`"${comGaleria.name}" da marca Sarmanho`);
  });

  it("a busca do catálogo acha as peças pela marca", async () => {
    const user = userEvent.setup();
    render(<App />);
    const grid = await screen.findByTestId("product-grid");
    await within(grid).findAllByRole("button", { name: /Ver detalhes de/ });
    await user.type(screen.getByRole("searchbox", { name: /Buscar peça/ }), "sarmanho");
    await waitFor(() =>
      expect(within(grid).getAllByRole("button", { name: /Ver detalhes de/ })).toHaveLength(brandProducts("Sarmanho").length),
    );
  });
});
