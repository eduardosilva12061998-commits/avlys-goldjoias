import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App, isTryOnRoute } from "../../src/app/App";
import { findProduct } from "../../src/domain/catalog";
import { features } from "../../src/domain/features";
import { itemsOfKind } from "../../src/domain/tryon";

describe("provador virtual (integração)", () => {
  beforeEach(() => {
    features.tryOn = true;
  });

  afterEach(() => {
    features.tryOn = false;
    window.history.replaceState(null, "", "/");
  });

  it("reconhece o endereço do provador", () => {
    expect(isTryOnRoute("/provador", "")).toBe(true);
    expect(isTryOnRoute("/provador/", "")).toBe(true);
    expect(isTryOnRoute("/", "#provador")).toBe(true);
    expect(isTryOnRoute("/", "")).toBe(false);
    expect(isTryOnRoute("/provadorx", "")).toBe(false);
  });

  it("botão Experimentar abre o provador com a peça e as opções", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole("link", { name: "Provador" })).toHaveAttribute("href", "/provador");

    const grid = screen.getByTestId("brand-sarmanho");
    await user.click(within(grid).getByRole("button", { name: "Ver detalhes de Anel Infantil Cupcake" }));
    const modal = await screen.findByRole("dialog", { name: "Anel Infantil Cupcake" });
    await user.click(within(modal).getByTestId("experimentar"));

    const rotulo = await screen.findByText("Provador virtual", {}, { timeout: 8000 });
    const provador = rotulo.closest<HTMLElement>('[role="dialog"]');
    if (!provador) throw new Error("provador não abriu como diálogo");
    expect(provador).toHaveAccessibleName("Anel Infantil Cupcake");
    expect(within(provador).getByRole("tab", { name: "Anéis" })).toHaveAttribute("aria-selected", "true");
    expect(within(provador).getByRole("button", { name: "Anel Infantil Cupcake" })).toHaveAttribute("aria-pressed", "true");
    expect(within(provador).getByRole("button", { name: "Abrir câmera" })).toBeInTheDocument();
    expect(within(provador).getByText("Enviar foto")).toBeInTheDocument();
    expect(within(provador).getByRole("combobox")).toHaveValue("anelar");

    await user.click(within(provador).getByRole("tab", { name: "Brincos" }));
    const brincos = within(provador).getByRole("list", { name: "Peças para provar" });
    expect(within(brincos).getAllByRole("button")).toHaveLength(itemsOfKind("brinco").length);
    expect(within(provador).queryByRole("combobox")).not.toBeInTheDocument();

    await user.click(within(provador).getByRole("button", { name: "Fechar provador" }));
    expect(await screen.findByRole("dialog", { name: "Anel Infantil Cupcake" })).toBeInTheDocument();
  });

  it("peça sem recorte não mostra o botão Experimentar", async () => {
    const user = userEvent.setup();
    render(<App />);
    const grid = screen.getByTestId("brand-sarmanho");
    await user.click(within(grid).getByRole("button", { name: "Ver detalhes de Pulseira Infantil Figa Prata" }));
    const modal = await screen.findByRole("dialog", { name: "Pulseira Infantil Figa Prata" });
    expect(within(modal).queryByTestId("experimentar")).not.toBeInTheDocument();
  });

  it("a página /provador abre em tela cheia com a peça do endereço", async () => {
    window.history.replaceState(null, "", "/provador?peca=dd2orkblig-");
    render(<App />);
    const nome = findProduct("dd2orkblig-")?.name ?? "";
    expect(await screen.findByRole("heading", { name: nome })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Colares" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("button", { name: "Voltar para a loja" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Coleção Sarmanho" })).not.toBeInTheDocument();
  });
});

describe("provador bloqueado (integração)", () => {
  afterEach(() => {
    features.tryOn = false;
    window.history.replaceState(null, "", "/");
  });

  it("trava o menu e o botão da peça, sem abrir o provador", async () => {
    features.tryOn = false;
    const user = userEvent.setup();
    render(<App />);
    expect(screen.queryByRole("link", { name: "Provador" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Provador" })).toBeDisabled();

    const grid = screen.getByTestId("brand-sarmanho");
    await user.click(within(grid).getByRole("button", { name: "Ver detalhes de Anel Infantil Cupcake" }));
    const modal = await screen.findByRole("dialog", { name: "Anel Infantil Cupcake" });
    const botao = within(modal).getByTestId("experimentar");
    expect(botao).toBeDisabled();
    expect(botao).toHaveTextContent("Provador indisponível");
    await user.click(botao);
    expect(screen.queryByText("Provador virtual")).not.toBeInTheDocument();
  });

  it("o endereço /provador mostra a loja normal", () => {
    features.tryOn = false;
    window.history.replaceState(null, "", "/provador");
    render(<App />);
    expect(screen.getByRole("region", { name: "Coleção Sarmanho" })).toBeInTheDocument();
    expect(screen.queryByText("Provador virtual")).not.toBeInTheDocument();
  });
});
