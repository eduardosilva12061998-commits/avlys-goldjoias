import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../../src/app/App";
import { products } from "../../src/domain/products";

describe("fluxo de compra (integração)", () => {
  it("filtra por categoria, adiciona à sacola e gera o pedido no WhatsApp", async () => {
    const user = userEvent.setup();
    render(<App />);

    const grid = await screen.findByTestId("product-grid");
    await within(grid).findAllByRole("button", { name: /Ver detalhes de/ });

    await user.click(screen.getByRole("tab", { name: /Prata 925/ }));
    const prata = products.filter((p) => p.category === "prata");
    await waitFor(() => expect(within(grid).getAllByRole("button", { name: /Ver detalhes de/ })).toHaveLength(prata.length));

    const peca = prata[0];
    if (!peca) throw new Error("sem peça de prata no catálogo");
    await user.click(screen.getByTestId(`add-${peca.id}`));

    const dialog = await screen.findByRole("dialog", { name: "Sua sacola" });
    expect(within(dialog).getByText(peca.name)).toBeInTheDocument();
    expect(screen.getByTestId("open-cart")).toHaveAccessibleName(/1 itens/);

    await user.click(within(dialog).getByRole("button", { name: "Aumentar" }));
    expect(screen.getByTestId(`qty-${peca.id}`)).toHaveTextContent("2");

    const link = within(dialog).getByTestId("finalizar-whatsapp");
    const href = decodeURIComponent(link.getAttribute("href") ?? "");
    expect(href).toContain("wa.me/5599984452072");
    expect(href).toContain(`2x ${peca.name}`);
  });

  it("busca sem resultado mostra mensagem amigável", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findAllByRole("button", { name: /Ver detalhes de/ });
    await user.type(screen.getByRole("searchbox", { name: /Buscar peça/ }), "xyzxyz");
    expect(await screen.findByRole("status")).toHaveTextContent("Nenhuma peça encontrada");
  });

  it("abre o detalhe da peça com consulta de preço no WhatsApp", async () => {
    const user = userEvent.setup();
    render(<App />);
    const first = products[0];
    if (!first) throw new Error("catálogo vazio");
    await user.click(await screen.findByRole("button", { name: `Ver detalhes de ${first.name}` }));
    const dialog = await screen.findByRole("dialog", { name: first.name });
    const href = decodeURIComponent(within(dialog).getByTestId("consultar-whatsapp").getAttribute("href") ?? "");
    expect(href).toContain(first.name);
  });
});
